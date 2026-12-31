import {
  getGameStorage,
  setActiveFileHandle,
  getActiveFileHandle,
  collectExportSnapshot,
  applyImportedSnapshot,
} from "../utils/storage";
import { SaveStatusIndicator } from "./SaveStatusIndicator";
import { getCurrency, setCurrency, CurrencySymbol } from "../utils/currency";
import {
  playSound,
  setSoundEnabled as setGlobalSoundEnabled,
  getSoundVolume,
  setSoundVolume,
  getSoundPack,
  setSoundPack,
  SOUND_PACKS,
  SoundPack,
} from "../utils/audio";
import React, { useState, useRef, useMemo, useEffect } from "react";
import { scrollAppTo } from "../utils/scroll";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Trash2,
  ShieldAlert,
  Check,
  X,
  AlertTriangle,
  Download,
  Upload,
  Database,
  Settings2,
  Volume2,
  VolumeX,
  Zap,
  Activity,
  DollarSign,
  Award,
  BookOpen,
  ShieldCheck,
  Shield,
  Scale,
  Plane,
  Compass,
  RotateCcw,
  Play,
  Palette,
  Eye,
  Bell,
  MousePointer2,
  Table2,
  Type,
} from "lucide-react";
import { CustomPlayer } from "../types";
import CreditsModal from "./CreditsModal";
import { DatabaseVerifierModal } from "./DatabaseVerifierModal";
import { ThemeSwitcherModal } from "./ThemeSwitcherModal";
import { CLUBS } from "../data/db";
import { RAW_PLAYERS } from "../data/players";
import { ACHIEVEMENTS, getUnlockedAchievements } from "../data/achievements";
import { getAllSaveSlots } from "../utils/saveSlots";
import { getThemeById, isLightTheme } from "../data/themes";
import {
  CursorStyleMode,
  getSavedCursorStyle,
  setSavedCursorStyle,
} from "./CustomCursor";
import {
  getUiPreferences,
  saveUiPreferences,
  UiFontScale,
  UiPreferences,
} from "../utils/uiPreferences";
import { TUTORIAL_REGISTRY } from "../utils/tutorials";
import { useTutorial } from "./tutorials/TutorialContext";
import {
  NarrationRate,
  speakTestSample,
  stopNarration,
} from "../utils/tutorialNarration";

interface Props {
  onBack: () => void;
  onResetData: () => void;
  hallOfFame: CustomPlayer[];
  onImportHallOfFame: (data: CustomPlayer[]) => void;
  onHotReloadSaveData?: () => void;
}

type SettingsTab =
  | "gameplay"
  | "appearance"
  | "audio"
  | "tutorials"
  | "storage"
  | "diagnostics"
  | "danger";

export default function SettingsScreen({
  onBack,
  onResetData,
  hallOfFame,
  onHotReloadSaveData,
}: Props) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("gameplay");

  useEffect(() => {
    scrollAppTo(0, 0);
  }, [activeTab]);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [showDbVerifier, setShowDbVerifier] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);

  const [soundEnabled, setSoundEnabled] = useState(
    () => getGameStorage().getItem("sound_enabled") !== "false",
  );
  const [soundVolume, setSoundVolumeState] = useState(() =>
    Math.round(getSoundVolume() * 100),
  );
  const [soundPack, setSoundPackState] = useState<SoundPack>(() =>
    getSoundPack(),
  );
  const [fastSim, setFastSim] = useState(
    () => getGameStorage().getItem("fast_sim") === "true",
  );
  const [hardMode, setHardMode] = useState(
    () => getGameStorage().getItem("hard_mode") === "true",
  );
  const [careerLoyalty, setCareerLoyalty] = useState(
    () => getGameStorage().getItem("career_loyalty_mode") || "flexible",
  );
  const [currency, setCurrencyState] = useState<CurrencySymbol>(getCurrency());
  const [uiPrefs, setUiPrefs] = useState<UiPreferences>(() =>
    getUiPreferences(),
  );
  const [cursorStyle, setCursorStyle] = useState<CursorStyleMode>(() =>
    getSavedCursorStyle(),
  );
  const [currentThemeId, setCurrentThemeId] = useState(
    () => getGameStorage().getItem("app_theme") || "paper",
  );
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const {
    hasSeen,
    openTour,
    resetTour,
    resetAll,
    narrationPrefs,
    narrationState,
    narrationVoices,
    updateNarrationPrefs,
  } = useTutorial();

  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const triggerFeedback = (msg: string) => {
    setSaveSuccessMsg(msg);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setSaveSuccessMsg(null), 2600);
  };

  const changeCurrency = (newCurrency: CurrencySymbol) => {
    setCurrencyState(newCurrency);
    setCurrency(newCurrency);
    getGameStorage().setItem("currency", newCurrency);
    playSound("click");
    triggerFeedback(`Currency updated to ${newCurrency}`);
  };

  const [saveMode, setSaveMode] = useState<"browser" | "local_file">(
    () =>
      (getGameStorage().getItem("save_mode") as "browser" | "local_file") ||
      "browser",
  );

  const toggleSaveMode = async (mode: "browser" | "local_file") => {
    if (mode === "local_file") {
      try {
        if ("showSaveFilePicker" in window) {
          const handle = await (window as any).showSaveFilePicker({
            suggestedName: `football_legacy_save.json`,
            types: [
              {
                description: "JSON Files",
                accept: { "application/json": [".json"] },
              },
            ],
          });
          await setActiveFileHandle(handle);
          setSaveMode(mode);
          getGameStorage().setItem("save_mode", mode);
          playSound("completed");
          triggerFeedback("Auto-saving to local file enabled");
        } else {
          setSaveMode("browser");
          getGameStorage().setItem("save_mode", "browser");
          triggerFeedback("Local file sync unavailable; using Browser Storage");
        }
      } catch (e) {
        console.error(e);
      }
    } else {
      setSaveMode("browser");
      getGameStorage().setItem("save_mode", mode);
      setActiveFileHandle(null);
      playSound("click");
      triggerFeedback("Switched to Browser Storage mode");
    }
  };

  const toggleSound = () => {
    const val = !soundEnabled;
    setSoundEnabled(val);
    setGlobalSoundEnabled(val);
    getGameStorage().setItem("sound_enabled", val.toString());
    if (val) playSound("click");
    triggerFeedback(val ? "Sound effects enabled" : "Sound effects muted");
  };

  const handleVolumeChange = (pct: number) => {
    setSoundVolumeState(pct);
    setSoundVolume(pct / 100);
  };

  const handleSelectPack = (pack: SoundPack) => {
    setSoundPackState(pack);
    setSoundPack(pack);
    playSound("contract_sign");
    const label = SOUND_PACKS.find((p) => p.id === pack)?.label || pack;
    triggerFeedback(`Sound pack switched to ${label}`);
  };

  const toggleFastSim = () => {
    const val = !fastSim;
    setFastSim(val);
    getGameStorage().setItem("fast_sim", val.toString());
    playSound("click");
    triggerFeedback(val ? "Fast simulation enabled" : "Standard simulation enabled");
  };

  const toggleHardMode = () => {
    const val = !hardMode;
    setHardMode(val);
    getGameStorage().setItem("hard_mode", val.toString());
    playSound("click");
    triggerFeedback(val ? "Hard mode enabled" : "Standard difficulty enabled");
  };

  const changeLoyalty = (modeId: string) => {
    setCareerLoyalty(modeId);
    getGameStorage().setItem("career_loyalty_mode", modeId);
    playSound("click");
    triggerFeedback("Career loyalty policy updated");
  };

  const updateUiPref = (partial: Partial<UiPreferences>, label: string) => {
    const next = saveUiPreferences(partial);
    setUiPrefs(next);
    playSound("click");
    triggerFeedback(label);
  };

  const handleCursorChange = (mode: CursorStyleMode) => {
    setCursorStyle(mode);
    setSavedCursorStyle(mode);
    playSound("click");
    triggerFeedback("Pointer style updated");
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    const exportData = collectExportSnapshot();
    const dataStr = JSON.stringify(exportData, null, 2);

    if ("showSaveFilePicker" in window) {
      try {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: `career_save_${new Date().toISOString().split("T")[0]}.json`,
          types: [
            {
              description: "JSON Files",
              accept: { "application/json": [".json"] },
            },
          ],
        });

        await setActiveFileHandle(handle);
        setSaveMode("local_file");
        getGameStorage().setItem("save_mode", "local_file");
        playSound("trophy");
        triggerFeedback("Career exported and linked to local file");
        return;
      } catch (e) {
        console.error(e);
      }
    }

    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `career_save_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    playSound("completed");
    triggerFeedback("Career backup downloaded");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        const hasCareerData = applyImportedSnapshot(parsed);

        if (hasCareerData) {
          if (parsed["sound_enabled"] !== undefined) {
            setGlobalSoundEnabled(parsed["sound_enabled"] !== "false");
          }
          if (parsed["currency"] !== undefined) {
            setCurrency(parsed["currency"] as CurrencySymbol);
          }
          if (parsed["app_theme"]) {
            document.documentElement.setAttribute("data-theme", parsed["app_theme"]);
            setCurrentThemeId(parsed["app_theme"]);
          }
          playSound("trophy");
          triggerFeedback("Career save loaded and restored");
          onHotReloadSaveData?.();
        } else {
          triggerFeedback("Invalid career save file format");
        }
      } catch {
        triggerFeedback("Failed to parse the selected save file");
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  };

  const activeTheme = useMemo(() => getThemeById(currentThemeId), [currentThemeId]);
  const storageStats = useMemo(() => {
    const unlockedAch = getUnlockedAchievements().length;
    const careerSlots = getAllSaveSlots().length;
    return {
      hallOfFameCount: hallOfFame.length,
      unlockedAch,
      totalAch: ACHIEVEMENTS.length,
      careerSlots,
    };
  }, [hallOfFame.length]);

  const navItems: {
    id: SettingsTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    tone?: "danger";
  }[] = [
    { id: "gameplay", label: "Gameplay & Rules", icon: Settings2 },
    { id: "appearance", label: "Appearance & UI", icon: Palette },
    { id: "audio", label: "Audio & Voice", icon: Volume2 },
    { id: "tutorials", label: "Tutorials", icon: Compass },
    { id: "storage", label: "Saves & Backups", icon: Database },
    { id: "diagnostics", label: "Database & Credits", icon: ShieldCheck },
    { id: "danger", label: "Danger Zone", icon: ShieldAlert, tone: "danger" },
  ];

  const renderToggleSwitch = (
    checked: boolean,
    onClick: () => void,
    label: string,
    accentClass = "bg-[var(--theme-accent)]",
  ) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="min-w-[54px] min-h-[44px] flex items-center justify-end shrink-0 cursor-pointer"
    >
      <div
        className={`w-12 h-6 rounded-full transition-colors relative ${
          checked
            ? accentClass
            : "bg-[var(--bg-tertiary)] border border-[var(--border-color)]"
        }`}
      >
        <div
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? "left-6" : "left-0.5"
          }`}
        />
      </div>
    </button>
  );

  return (
    <div className="flex-1 flex flex-col min-h-[calc(100dvh-4.5rem)] relative w-full max-w-full">
      <div className="flex-1 flex flex-col py-2 sm:py-4 w-full select-none relative z-10 pb-20 sm:pb-16">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playSound("click");
                onBack();
              }}
              className="min-h-[42px] group flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors px-3.5 py-2 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)]/50 shadow-xs cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              <span className="font-semibold text-xs tracking-wide">Main Menu</span>
            </button>
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-display text-[var(--text-primary)] uppercase tracking-tight leading-none">
                Preferences &amp; System
              </h2>
              <p className="text-[11px] text-[var(--text-muted)] mt-1">
                Configure simulation rules, visual theme, accessibility, audio, and backups
              </p>
            </div>
          </div>

          <AnimatePresence>
            {saveSuccessMsg && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-semibold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>{saveSuccessMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Two-column Workspace on Desktop, Tab Strip on Mobile */}
        <div className="flex flex-col lg:flex-row gap-5 flex-1">
          {/* Navigation Rail / Tabs */}
          <nav
            aria-label="Settings Categories"
            className="lg:w-60 shrink-0 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1.5 lg:pb-0 scrollbar-none"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isDanger = item.tone === "danger";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setActiveTab(item.id);
                  }}
                  className={`min-h-[42px] px-3.5 py-2.5 rounded-xl border text-left flex items-center gap-2.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? isDanger
                        ? "bg-rose-600 border-rose-600 text-white"
                        : "bg-[var(--text-primary)] border-[var(--text-primary)] text-[var(--bg-primary)]"
                      : isDanger
                        ? "paper-bg border-rose-500/30 text-rose-600 dark:text-rose-400 hover:border-rose-500/60"
                        : "paper-bg border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-muted)]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Active Section Content */}
          <div className="flex-1 min-w-0 space-y-5">
            {activeTab === "gameplay" && (
              <>
                <div className="paper-bg border border-[var(--border-color)] rounded-xl p-5 sm:p-6 space-y-4">
                  <div className="pb-3 border-b border-[var(--border-color)]">
                    <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                      Simulation &amp; Currency Rules
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Control transfer economy display, match simulation speed, and career realism
                    </p>
                  </div>

                  {/* Currency Display */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border border-[var(--border-color)] paper-darker gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                        <DollarSign className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[var(--text-primary)]">
                          Currency Display
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          Preferred unit for transfer valuations, wages, and club budgets
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 sm:flex items-center bg-[var(--bg-tertiary)] rounded-lg p-1 border border-[var(--border-color)] gap-1 shrink-0">
                      {(
                        [
                          { sym: "€", label: "€ Euro" },
                          { sym: "$", label: "$ Dollar" },
                          { sym: "£", label: "£ Pound" },
                        ] as const
                      ).map((c) => (
                        <button
                          key={c.sym}
                          type="button"
                          onClick={() => changeCurrency(c.sym)}
                          className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                            currency === c.sym
                              ? "bg-emerald-500 text-white"
                              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Fast Sim */}
                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--border-color)] paper-darker gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                        <Zap className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[var(--text-primary)]">
                          Fast Simulation
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          Skip matchday pacing animations when advancing seasons
                        </div>
                      </div>
                    </div>
                    {renderToggleSwitch(fastSim, toggleFastSim, "Toggle Fast Simulation", "bg-amber-500")}
                  </div>

                  {/* Hard Mode */}
                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--border-color)] paper-darker gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 shrink-0">
                        <Activity className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[var(--text-primary)]">
                          Hard Mode
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          Stricter transfer demands, tougher match ratings, and higher injury risk
                        </div>
                      </div>
                    </div>
                    {renderToggleSwitch(hardMode, toggleHardMode, "Toggle Hard Mode", "bg-rose-500")}
                  </div>

                  {/* Smart Auto-Pause */}
                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--border-color)] paper-darker gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 shrink-0">
                        <Bell className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[var(--text-primary)]">
                          Smart Event Auto-Pause
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          Automatically pause simulation calendars on major offers, crises, and international call-ups
                        </div>
                      </div>
                    </div>
                    {renderToggleSwitch(
                      uiPrefs.autoPauseEvents,
                      () =>
                        updateUiPref(
                          { autoPauseEvents: !uiPrefs.autoPauseEvents },
                          uiPrefs.autoPauseEvents
                            ? "Smart event auto-pause disabled"
                            : "Smart event auto-pause enabled",
                        ),
                      "Toggle Smart Event Auto-Pause",
                    )}
                  </div>
                </div>

                {/* Loyalty Policy */}
                <div className="paper-bg border border-[var(--border-color)] rounded-xl p-5 sm:p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                      <Award className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[var(--text-primary)]">
                        Career Loyalty Policy
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        Control how frequently AI offers arrive during a Player Career
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: "one_club_man", label: "One-Club Legend", icon: Shield, desc: "Stay loyal to your starting club" },
                      { id: "flexible", label: "Flexible", icon: Scale, desc: "Balanced realistic transfer interest" },
                      { id: "journeyman", label: "Journeyman", icon: Plane, desc: "Frequent transfers across leagues" },
                    ].map((mode) => {
                      const ModeIcon = mode.icon;
                      const active = careerLoyalty === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => changeLoyalty(mode.id)}
                          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? "bg-indigo-500/12 border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold"
                              : "paper-darker border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <div className="text-xs font-bold flex items-center gap-2">
                            <ModeIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{mode.label}</span>
                          </div>
                          <div className="text-[11px] opacity-80 leading-snug mt-1">
                            {mode.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {activeTab === "appearance" && (
              <div className="paper-bg border border-[var(--border-color)] rounded-xl p-5 sm:p-6 space-y-5">
                <div className="pb-3 border-b border-[var(--border-color)]">
                  <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                    Visual Theme, Typography &amp; Accessibility
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Personalize surface finishes, pointer design, table density, and motion
                  </p>
                </div>

                {/* Active Theme Card */}
                <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-14 h-12 rounded-lg border flex flex-col justify-between p-1.5 shrink-0"
                      style={{
                        backgroundColor: activeTheme.bgPreview,
                        borderColor: activeTheme.borderPreview,
                      }}
                    >
                      <div className="flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: activeTheme.accentPreview }}
                        />
                        <span
                          className="h-1 w-6 rounded-full opacity-70"
                          style={{ backgroundColor: activeTheme.textColorPreview }}
                        />
                      </div>
                      <div
                        className="h-3 rounded border"
                        style={{
                          backgroundColor: activeTheme.cardPreview,
                          borderColor: activeTheme.borderPreview,
                        }}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase tracking-widest text-[var(--theme-accent)] font-bold">
                        Active Theme · {isLightTheme(activeTheme.id) ? "Light" : "Dark"} Edition
                      </div>
                      <div className="text-sm font-black text-[var(--text-primary)] truncate">
                        {activeTheme.name}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] truncate">
                        {activeTheme.fontPairing} · {activeTheme.surfaceTextureName}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setShowThemeModal(true);
                    }}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--theme-accent)] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-110 transition-all shrink-0 cursor-pointer"
                  >
                    <Palette className="w-4 h-4" />
                    <span>Open Theme Studio</span>
                  </button>
                </div>

                {/* Mouse Pointer Style */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border border-[var(--border-color)] paper-darker gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-[var(--theme-accent)]/15 text-[var(--theme-accent)] shrink-0">
                      <MousePointer2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[var(--text-primary)]">
                        Cursor Pointer Style
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        Choose tactical desktop cursor or standard OS cursor
                      </div>
                    </div>
                  </div>
                  <div className="inline-flex items-center p-1 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] shrink-0">
                    {(
                      [
                        { id: "fm", label: "FM Hand" },
                        { id: "tactical", label: "Tactical" },
                        { id: "system", label: "System" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleCursorChange(opt.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                          cursorStyle === opt.id
                            ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Text Scale */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border border-[var(--border-color)] paper-darker gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-500 shrink-0">
                      <Type className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[var(--text-primary)]">
                        Interface Text Scale
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        Adjust global readability across tables, dossiers, and menus
                      </div>
                    </div>
                  </div>
                  <div className="inline-flex items-center p-1 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] shrink-0">
                    {(
                      [
                        { id: "compact", label: "Compact" },
                        { id: "default", label: "Standard" },
                        { id: "large", label: "Large" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          updateUiPref(
                            { fontScale: opt.id as UiFontScale },
                            `Text scale set to ${opt.label}`,
                          )
                        }
                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                          uiPrefs.fontScale === opt.id
                            ? "bg-[var(--text-primary)] text-[var(--bg-primary)]"
                            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Compact Data Tables */}
                <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--border-color)] paper-darker gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400 shrink-0">
                      <Table2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[var(--text-primary)]">
                        Compact Data Tables
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        Tighter row padding for league standings, client rosters, and scouting tables
                      </div>
                    </div>
                  </div>
                  {renderToggleSwitch(
                    uiPrefs.compactTables,
                    () =>
                      updateUiPref(
                        { compactTables: !uiPrefs.compactTables },
                        uiPrefs.compactTables
                          ? "Standard table spacing restored"
                          : "Compact table density enabled",
                      ),
                    "Toggle Compact Data Tables",
                  )}
                </div>

                {/* Reduced Motion */}
                <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--border-color)] paper-darker gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-400 shrink-0">
                      <Eye className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[var(--text-primary)]">
                        Reduced Motion
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        Minimize screen transitions and animations across all modes
                      </div>
                    </div>
                  </div>
                  {renderToggleSwitch(
                    uiPrefs.reducedMotion,
                    () =>
                      updateUiPref(
                        { reducedMotion: !uiPrefs.reducedMotion },
                        uiPrefs.reducedMotion
                          ? "Full animations enabled"
                          : "Reduced motion enabled",
                      ),
                    "Toggle Reduced Motion",
                  )}
                </div>
              </div>
            )}

            {activeTab === "audio" && (
              <div className="paper-bg border border-[var(--border-color)] rounded-xl p-5 sm:p-6 space-y-5">
                <div className="pb-3 border-b border-[var(--border-color)]">
                  <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                    Sound Effects &amp; Voice Narration
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Fine-tune UI sound packs, stadium audio volume, and spoken walkthrough narration
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-[var(--border-color)] paper-darker space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`p-2 rounded-lg shrink-0 ${
                          soundEnabled
                            ? "bg-indigo-500/20 text-indigo-600 dark:text-indigo-400"
                            : "paper-bg text-[var(--text-faint)]"
                        }`}
                      >
                        {soundEnabled ? (
                          <Volume2 className="w-5 h-5" />
                        ) : (
                          <VolumeX className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[var(--text-primary)]">
                          Sound Effects &amp; Audio Pack
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          Master volume, UI feedback, transfer chimes &amp; stadium cues
                        </div>
                      </div>
                    </div>
                    {renderToggleSwitch(soundEnabled, toggleSound, "Toggle Sound Effects", "bg-indigo-500")}
                  </div>

                  {soundEnabled && (
                    <div className="pt-3 border-t border-[var(--border-color)] space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--text-secondary)]">
                          Master Volume{" "}
                          <span className="font-mono tabular-nums text-[var(--theme-accent)] ml-1">
                            {soundVolume}%
                          </span>
                        </span>
                        <div className="flex items-center gap-3 w-full sm:w-64">
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={soundVolume}
                            onChange={(e) => handleVolumeChange(Number(e.target.value))}
                            onMouseUp={() => playSound("coin_commission")}
                            onTouchEnd={() => playSound("coin_commission")}
                            className="flex-1 accent-indigo-500"
                            aria-label="Master Volume"
                          />
                          <button
                            type="button"
                            onClick={() => playSound("contract_sign")}
                            className="px-3 py-1.5 text-xs font-bold rounded-lg paper-bg border border-[var(--border-color)] text-[var(--text-primary)] hover:border-indigo-500 shrink-0 cursor-pointer"
                          >
                            Test
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {SOUND_PACKS.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => handleSelectPack(p.id)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              soundPack === p.id
                                ? "bg-indigo-500/15 border-indigo-500 text-[var(--text-primary)]"
                                : "paper-bg border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--text-muted)]"
                            }`}
                          >
                            <div className="text-xs font-bold">{p.label}</div>
                            <div className="text-[11px] text-[var(--text-muted)] leading-snug mt-0.5">
                              {p.desc}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {narrationState.supported && (
                  <div className="p-4 rounded-xl paper-darker border border-[var(--border-color)] space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`p-2 rounded-lg shrink-0 ${
                            narrationPrefs.enabled
                              ? "bg-[var(--theme-accent)]/15 text-[var(--theme-accent)]"
                              : "paper-bg text-[var(--text-faint)]"
                          }`}
                        >
                          {narrationPrefs.enabled ? (
                            <Volume2 className="w-5 h-5" />
                          ) : (
                            <VolumeX className="w-5 h-5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[var(--text-primary)]">
                            Tutorial Voice Narration
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">
                            Read walkthrough steps, mode intros, and guides aloud automatically
                          </div>
                        </div>
                      </div>
                      {renderToggleSwitch(
                        narrationPrefs.enabled,
                        () => {
                          playSound("click");
                          const nextEnabled = !narrationPrefs.enabled;
                          updateNarrationPrefs({ enabled: nextEnabled });
                          triggerFeedback(
                            nextEnabled
                              ? "Tutorial voice narration enabled"
                              : "Tutorial voice narration muted",
                          );
                        },
                        "Toggle Tutorial Voice Narration",
                      )}
                    </div>

                    {narrationPrefs.enabled && (
                      <div className="pt-3 border-t border-[var(--border-color)]/70 grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                        <div className="flex items-center gap-2 min-w-0">
                          <select
                            aria-label="Narration Voice"
                            value={narrationPrefs.voiceURI}
                            onChange={(e) => updateNarrationPrefs({ voiceURI: e.target.value })}
                            className="flex-1 min-w-0 min-h-[36px] px-2.5 py-1 rounded-lg paper-bg border border-[var(--border-color)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--theme-accent)] truncate cursor-pointer"
                          >
                            <option value="">Auto (Best English Voice)</option>
                            {narrationVoices.map((v) => (
                              <option key={v.voiceURI} value={v.voiceURI}>
                                {v.name} ({v.lang})
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              if (narrationState.status === "speaking") {
                                stopNarration();
                              } else {
                                speakTestSample();
                              }
                            }}
                            className="min-h-[36px] px-3 py-1 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-xs font-bold text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
                          >
                            {narrationState.status === "speaking" ? "Stop" : "Test"}
                          </button>
                        </div>

                        <div className="flex items-center justify-between md:justify-center gap-2">
                          <span className="text-xs font-semibold text-[var(--text-muted)] whitespace-nowrap">
                            Speed
                          </span>
                          <div className="flex items-center gap-1">
                            {([0.85, 1, 1.15, 1.3] as NarrationRate[]).map((rate) => {
                              const active = narrationPrefs.rate === rate;
                              return (
                                <button
                                  key={rate}
                                  type="button"
                                  onClick={() => {
                                    playSound("click");
                                    updateNarrationPrefs({ rate });
                                  }}
                                  className={`min-h-[32px] px-2 py-1 rounded-md text-xs font-mono font-bold tabular-nums border transition-colors cursor-pointer ${
                                    active
                                      ? "text-white border-transparent bg-[var(--theme-accent)]"
                                      : "paper-bg border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                  }`}
                                >
                                  {rate === 1 ? "1.0×" : `${rate}×`}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-2">
                          <span className="text-xs font-semibold text-[var(--text-muted)]">
                            Auto-advance
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              playSound("click");
                              updateNarrationPrefs({ autoAdvance: !narrationPrefs.autoAdvance });
                            }}
                            className={`min-h-[32px] px-3 py-1 rounded-md border text-xs font-bold transition-colors cursor-pointer ${
                              narrationPrefs.autoAdvance
                                ? "border-[var(--theme-accent)] text-[var(--theme-accent)] paper-bg"
                                : "border-[var(--border-color)] text-[var(--text-muted)] paper-bg hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {narrationPrefs.autoAdvance ? "Enabled" : "Off"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "tutorials" && (
              <div className="paper-bg border border-[var(--border-color)] rounded-xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-color)]">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                      Interactive Tutorials &amp; Mode Tours
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Replay onboarding tours or reset specific mode spotlights
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        onBack();
                        window.setTimeout(() => openTour("launch_modes"), 220);
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[var(--theme-accent)] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 hover:brightness-110 transition-all cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Replay Launch Tour</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        resetAll();
                        triggerFeedback("All tutorials reset for next entry");
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-lg paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset All</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TUTORIAL_REGISTRY.map((tour) => {
                    const completed = hasSeen(tour.id);
                    return (
                      <div
                        key={tour.id}
                        className="p-3.5 rounded-xl paper-darker border border-[var(--border-color)] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                            {tour.title}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                            {completed ? "Completed" : "Ready on next visit"} · {tour.modeLabel}
                          </div>
                        </div>
                        {tour.id === "launch_modes" ? (
                          <button
                            type="button"
                            onClick={() => {
                              playSound("click");
                              onBack();
                              window.setTimeout(() => openTour("launch_modes"), 220);
                            }}
                            className="min-h-[34px] px-3 py-1 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-xs font-bold text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
                          >
                            Replay
                          </button>
                        ) : completed ? (
                          <button
                            type="button"
                            onClick={() => {
                              playSound("click");
                              resetTour(tour.id);
                              triggerFeedback(`${tour.title} reset for next entry`);
                            }}
                            className="min-h-[34px] px-3 py-1 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
                          >
                            Reset
                          </button>
                        ) : (
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 shrink-0">
                            Ready
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "storage" && (
              <div className="paper-bg border border-[var(--border-color)] rounded-xl p-5 sm:p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-color)]">
                  <div>
                    <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                      <Database className="w-5 h-5" /> Save Storage &amp; Portable Backups
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Manage browser storage, local JSON auto-sync, and export/import snapshots
                    </p>
                  </div>
                  <SaveStatusIndicator
                    onRestoredFromBackup={onHotReloadSaveData}
                    onNotify={(msg) => triggerFeedback(msg)}
                  />
                </div>

                {/* Live Save Inventory Summary */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                      Career Slots
                    </div>
                    <div className="text-lg font-black font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                      {storageStats.careerSlots}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                      Hall of Fame
                    </div>
                    <div className="text-lg font-black font-mono tabular-nums text-amber-500 mt-0.5">
                      {storageStats.hallOfFameCount}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                      Achievements
                    </div>
                    <div className="text-lg font-black font-mono tabular-nums text-emerald-500 mt-0.5">
                      {storageStats.unlockedAch}/{storageStats.totalAch}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => toggleSaveMode("browser")}
                    className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                      saveMode === "browser"
                        ? "bg-emerald-500/15 border-emerald-500/50"
                        : "paper-darker border-[var(--border-color)]"
                    }`}
                  >
                    <div className="font-bold text-sm text-[var(--text-primary)] flex items-center gap-2">
                      <span
                        className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                          saveMode === "browser" ? "border-emerald-500" : "border-[var(--border-color)]"
                        }`}
                      >
                        {saveMode === "browser" && <span className="w-2 h-2 bg-emerald-500 rounded-full" />}
                      </span>
                      Browser Storage (Default)
                    </div>
                    <p className="text-xs text-[var(--text-muted)] pl-5 mt-1 leading-relaxed">
                      Saves automatically to local browser storage with IndexedDB snapshots.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSaveMode("local_file")}
                    className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                      saveMode === "local_file"
                        ? "bg-emerald-500/15 border-emerald-500/50"
                        : "paper-darker border-[var(--border-color)]"
                    }`}
                  >
                    <div className="font-bold text-sm text-[var(--text-primary)] flex flex-wrap items-center gap-2">
                      <span
                        className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                          saveMode === "local_file" ? "border-emerald-500" : "border-[var(--border-color)]"
                        }`}
                      >
                        {saveMode === "local_file" && <span className="w-2 h-2 bg-emerald-500 rounded-full" />}
                      </span>
                      <span>Local File (Auto-Sync)</span>
                      {saveMode === "local_file" && !getActiveFileHandle() && (
                        <span className="text-rose-600 dark:text-rose-400 text-[11px] font-mono">
                          · Disconnected (Click to Reconnect)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] pl-5 mt-1 leading-relaxed">
                      Continuously writes career progress directly to a JSON file on your device.
                    </p>
                  </button>
                </div>

                <div className="pt-2 border-t border-[var(--border-color)] space-y-3">
                  <h4 className="font-bold text-emerald-600 dark:text-emerald-400 text-xs uppercase tracking-wider">
                    Manual Backup &amp; Restore
                  </h4>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={handleExport}
                      className="min-h-[44px] bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 font-bold px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer flex-1 text-xs uppercase tracking-wider"
                    >
                      <Download className="w-4 h-4" /> Export Full Snapshot
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        if ("showOpenFilePicker" in window) {
                          try {
                            const [fileHandle] = await (window as any).showOpenFilePicker({
                              types: [{ description: "JSON Files", accept: { "application/json": [".json"] } }],
                            });
                            const file = await fileHandle.getFile();
                            const text = await file.text();
                            let parsed: unknown;
                            try {
                              parsed = JSON.parse(text);
                            } catch {
                              triggerFeedback("Failed to parse the selected save file");
                              return;
                            }
                            const hasCareerData = applyImportedSnapshot(parsed);
                            if (hasCareerData) {
                              await setActiveFileHandle(fileHandle);
                              setSaveMode("local_file");
                              getGameStorage().setItem("save_mode", "local_file");
                              playSound("trophy");
                              triggerFeedback("Career save loaded and linked for auto-sync");
                              onHotReloadSaveData?.();
                            } else {
                              triggerFeedback("No valid career data found in this file");
                            }
                          } catch (e: any) {
                            if (e?.name !== "AbortError") {
                              fileInputRef.current?.click();
                            }
                          }
                        } else {
                          fileInputRef.current?.click();
                        }
                      }}
                      className="min-h-[44px] paper-darker hover:bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-color)] font-bold px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer flex-1 text-xs uppercase tracking-wider"
                    >
                      <Upload className="w-4 h-4" /> Import Snapshot
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImport}
                      accept=".json"
                      className="hidden"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "diagnostics" && (
              <div className="space-y-5">
                <div className="paper-bg border border-indigo-500/35 rounded-xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-1">
                        Diagnostics &amp; QA · 1950–2027 Era Engine
                      </div>
                      <h3 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2 font-display uppercase tracking-wide">
                        <ShieldCheck className="w-5 h-5 text-indigo-500" /> Database Inspector &amp; Verifier
                      </h3>
                      <p className="text-[var(--text-muted)] text-xs mt-1 max-w-2xl leading-relaxed">
                        Inspect registered clubs, league tiers, historical Ballon d&apos;Or winners, positional OVR formulas, and 35-attribute schemas.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setShowDbVerifier(true);
                      }}
                      className="min-h-[44px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer text-xs uppercase tracking-wider shrink-0"
                    >
                      <Database className="w-4 h-4" /> Open Verifier
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Clubs
                      </div>
                      <div className="text-sm font-black font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                        {CLUBS.length}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Players
                      </div>
                      <div className="text-sm font-black font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                        {RAW_PLAYERS.length}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Attributes
                      </div>
                      <div className="text-sm font-black font-mono tabular-nums text-indigo-600 dark:text-indigo-400 mt-0.5">
                        35 Core
                      </div>
                    </div>
                    <div className="p-3 rounded-xl paper-darker border border-[var(--border-color)]">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        Checks
                      </div>
                      <div className="text-sm font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
                        8 Automated
                      </div>
                    </div>
                  </div>
                </div>

                <div className="paper-bg border border-amber-500/35 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1">
                      Production &amp; Historical Research
                    </div>
                    <h3 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2 font-display uppercase tracking-wide">
                      <Award className="w-5 h-5 text-amber-500" /> Credits &amp; Sources
                    </h3>
                    <p className="text-[var(--text-muted)] text-xs mt-1 max-w-lg leading-relaxed">
                      Created by <strong>Amine Mahdi</strong> (Maker &amp; Architect). Tested by <strong>Kamel Mahdi</strong> (Gameplay Balance &amp; QA).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setShowCredits(true);
                    }}
                    className="min-h-[44px] bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/40 font-bold px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer text-xs uppercase tracking-wider shrink-0"
                  >
                    <BookOpen className="w-4 h-4" /> View Full Credits
                  </button>
                </div>
              </div>
            )}

            {activeTab === "danger" && (
              <div className="paper-bg border border-rose-500/40 rounded-xl p-5 sm:p-6 space-y-4">
                <h3 className="text-xl font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" /> Danger Zone
                </h3>
                <p className="text-[var(--text-muted)] text-sm max-w-lg leading-relaxed">
                  Permanently wipe all career save slots, Agent &amp; Scout saves, Quiz progression,
                  achievements, and Hall of Fame entries. Visual theme and audio preferences stay intact.
                </p>

                <AnimatePresence mode="wait">
                  {!showConfirm ? (
                    <motion.button
                      key="alert-trigger"
                      type="button"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      onClick={() => {
                        playSound("click");
                        setShowConfirm(true);
                      }}
                      className="min-h-[44px] bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 border border-rose-500/50 font-bold px-6 py-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer text-xs uppercase tracking-wider"
                    >
                      <Trash2 className="w-4 h-4" /> Reset All Game Data
                    </motion.button>
                  ) : (
                    <motion.div
                      key="confirm-box"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="paper-darker border border-rose-500/50 rounded-xl p-5 space-y-4"
                    >
                      <p className="text-[var(--text-primary)] font-bold text-sm">
                        Are you sure you want to delete all careers and progression?
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            playSound("whoosh");
                            onResetData();
                            setShowConfirm(false);
                          }}
                          className="min-h-[42px] bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Check className="w-4 h-4" /> Yes, Reset Everything
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playSound("click");
                            setShowConfirm(false);
                          }}
                          className="min-h-[42px] paper-bg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" /> Cancel
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Desktop Done Bar */}
            <div className="hidden md:flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  playSound("completed");
                  onBack();
                }}
                className="min-h-[44px] bg-[var(--theme-accent)] hover:brightness-110 text-white font-bold py-3 px-7 rounded-xl transition-all flex items-center gap-2 cursor-pointer text-xs uppercase tracking-wider shadow-sm"
              >
                <Check className="w-4 h-4" /> Save &amp; Return
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Bottom Action Bar */}
      <div className="md:hidden sticky-mobile-bar paper-darker/95 backdrop-blur-md border-t border-[var(--border-color)] px-3 pt-2 flex items-center gap-2 shadow-2xl">
        <button
          type="button"
          onClick={() => {
            playSound("click");
            onBack();
          }}
          className="min-h-[44px] px-4 rounded-xl paper-bg border border-[var(--border-color)] text-[var(--text-secondary)] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Menu
        </button>
        <button
          type="button"
          onClick={() => {
            playSound("completed");
            onBack();
          }}
          className="min-h-[44px] flex-1 rounded-xl bg-[var(--theme-accent)] text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
        >
          <Check className="w-4 h-4" /> Save &amp; Return
        </button>
      </div>

      <CreditsModal isOpen={showCredits} onClose={() => setShowCredits(false)} />
      <DatabaseVerifierModal isOpen={showDbVerifier} onClose={() => setShowDbVerifier(false)} />
      <ThemeSwitcherModal
        isOpen={showThemeModal}
        onClose={() => {
          setShowThemeModal(false);
          setCurrentThemeId(getGameStorage().getItem("app_theme") || "paper");
        }}
      />
    </div>
  );
}
