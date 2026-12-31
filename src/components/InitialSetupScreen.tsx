import { useState } from "react";
import { motion } from "motion/react";
import { Save, Folder, Monitor, CheckCircle, ChevronRight, User } from "lucide-react";
import { getGameStorage, setActiveFileHandle } from "../utils/storage";
import { saveGlobalProfile } from "../data/achievements";

interface Props {
  onComplete: () => void;
}

export function InitialSetupScreen({ onComplete }: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [playerNumber, setPlayerNumber] = useState("10");
  const [nation, setNation] = useState("Argentina");
  const [position, setPosition] = useState("ST");

  const [saveMode, setSaveMode] = useState<"browser" | "local_file">("browser");

  const handleNext = () => {
    if (step === 1) {
      if (!name.trim()) {
        setErrorMsg("Please enter your player name to continue.");
        return;
      }
      setErrorMsg(null);
      setStep(2);
    }
  };

  const handleFinish = async () => {
    setErrorMsg(null);
    let chosenHandle: any = null;

    if (saveMode === "local_file") {
      try {
        if ("showSaveFilePicker" in window) {
          chosenHandle = await (window as any).showSaveFilePicker({
            suggestedName: `football_legacy_save.json`,
            types: [
              {
                description: "JSON Files",
                accept: { "application/json": [".json"] },
              },
            ],
          });
        } else {
          setErrorMsg(
            "Your browser does not support local file picker; using fast browser cache.",
          );
        }
      } catch (e) {
        console.error(e);
        // User cancelled file picker, let them choose again without crashing
        return;
      }
    }

    // Save profile first so the initial file write contains the complete setup state
    saveGlobalProfile({
      achievements: [],
      stats: {
        totalGoals: 0,
        totalAssists: 0,
        totalBallonDors: 0,
        totalWorldCups: 0,
        totalSeasons: 0,
      },
    });
    getGameStorage().setItem("legacy_profile_name", name);
    getGameStorage().setItem("legacy_profile_nickname", nickname);
    getGameStorage().setItem("legacy_profile_number", playerNumber);
    getGameStorage().setItem("legacy_profile_nation", nation);
    getGameStorage().setItem("legacy_profile_position", position);
    getGameStorage().setItem("legacy_setup_complete", "true");

    if (saveMode === "local_file" && chosenHandle) {
      getGameStorage().setItem("save_mode", "local_file");
      await setActiveFileHandle(chosenHandle);
    } else {
      getGameStorage().setItem("save_mode", "browser");
      await setActiveFileHandle(null);
    }

    onComplete();
  };

  return (
    <div className="fixed inset-0 bg-[var(--bg-primary)] z-[9999] flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_center,_var(--bg-secondary)_0%,_var(--bg-primary)_100%)]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl paper-bg border border-[var(--border-color)] rounded-2xl shadow-2xl p-8 sm:p-12"
      >
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-black font-display uppercase tracking-tighter text-[var(--text-primary)] mb-2">
            Initial Setup
          </h1>
          <p className="text-[var(--text-muted)] text-sm font-medium tracking-wide">
            Configure your Football Legacy experience
          </p>
        </div>

        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-2">
                  Player Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Amine"
                  maxLength={15}
                  className="w-full paper-bg border border-[var(--border-color)] rounded-sm p-3 text-[var(--text-primary)] font-medium focus:border-amber-500 focus:outline-none transition"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest mb-2">
                    Nickname (Optional)
                  </label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="e.g. El Pibe"
                    maxLength={20}
                    className="w-full paper-bg border border-[var(--border-color)] rounded-sm p-3 text-[var(--text-primary)] font-medium focus:border-amber-500 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest mb-2">
                    Kit Number
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={playerNumber}
                    onChange={(e) => setPlayerNumber(e.target.value.replace(/\D/g, ""))}
                    placeholder="10"
                    className="w-full paper-bg border border-[var(--border-color)] rounded-sm p-3 text-[var(--text-primary)] font-medium focus:border-amber-500 focus:outline-none transition"
                  />
                </div>
              </div>
            </div>
  

            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs font-bold text-red-400 text-center animate-shake">
                {errorMsg}
              </div>
            )}

            <button
              onClick={handleNext}
              className="w-full mt-8 bg-amber-600 hover:bg-amber-500 text-white font-black tracking-widest uppercase py-4 rounded-md transition-all flex justify-center items-center gap-2"
            >
              Continue <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-[var(--text-muted)] mb-3">
                Save Location
              </label>
              <div className="space-y-3">
                <div
                  onClick={() => setSaveMode("browser")}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    saveMode === "browser"
                      ? "bg-amber-500/10 border-amber-500"
                      : "paper-darker border-[var(--border-color)] hover:border-[var(--border-color)]"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <Monitor className={`w-6 h-6 ${saveMode === "browser" ? "text-amber-500" : "text-[var(--text-muted)]"}`} />
                    <div className="flex-1">
                      <div className="font-bold text-[var(--text-primary)]">Browser Storage</div>
                      <div className="text-[10px] text-[var(--text-muted)] mt-1">Automatic, fast, stored in browser cache.</div>
                    </div>
                    {saveMode === "browser" && <CheckCircle className="w-5 h-5 text-amber-500" />}
                  </div>
                </div>

                <div
                  onClick={() => setSaveMode("local_file")}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    saveMode === "local_file"
                      ? "bg-amber-500/10 border-amber-500"
                      : "paper-darker border-[var(--border-color)] hover:border-[var(--border-color)]"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <Folder className={`w-6 h-6 ${saveMode === "local_file" ? "text-amber-500" : "text-[var(--text-muted)]"}`} />
                    <div className="flex-1">
                      <div className="font-bold text-[var(--text-primary)]">Local File (Recommended)</div>
                      <div className="text-[10px] text-[var(--text-muted)] mt-1">Permanent backup. Will prompt to select a folder/file.</div>
                    </div>
                    {saveMode === "local_file" && <CheckCircle className="w-5 h-5 text-amber-500" />}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleFinish}
              className="w-full mt-8 bg-amber-600 hover:bg-amber-500 text-white font-black tracking-widest uppercase py-4 rounded-md transition-all flex justify-center items-center gap-2"
            >
              <Save className="w-5 h-5" /> Finish Setup
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
