import React from "react";
import { motion } from "motion/react";
import {
  X,
  Award,
  CheckCircle2,
  Lock,
  Sparkles,
  Building2,
  Trophy,
  Shirt,
  PackageCheck,
  Users,
  Crown,
  Scroll,
  GraduationCap,
} from "lucide-react";
import { MuseumAchievement } from "../../types/museum";

interface Props {
  achievements: MuseumAchievement[];
  onClose: () => void;
}

export function MuseumAchievementsModal({ achievements, onClose }: Props) {
  const completedCount = achievements.filter((a) => a.unlocked).length;
  const earnedXp = achievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + (a.rewardXp || 0), 0);
  const totalXp = achievements.reduce((sum, a) => sum + (a.rewardXp || 0), 0);
  const pct =
    achievements.length > 0 ? Math.round((completedCount / achievements.length) * 100) : 0;

  const sortedAchievements = [...achievements].sort((a, b) => {
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
    return b.progressPercent - a.progressPercent;
  });

  const getIcon = (iconName: string, unlocked: boolean) => {
    const style = { color: unlocked ? "var(--theme-accent)" : "var(--text-muted)" };
    switch (iconName) {
      case "Building2":
        return <Building2 className="w-5 h-5" style={style} />;
      case "Trophy":
        return <Trophy className="w-5 h-5" style={style} />;
      case "Shirt":
        return <Shirt className="w-5 h-5" style={style} />;
      case "PackageCheck":
        return <PackageCheck className="w-5 h-5" style={style} />;
      case "Users":
        return <Users className="w-5 h-5" style={style} />;
      case "Crown":
        return <Crown className="w-5 h-5" style={style} />;
      case "Scroll":
        return <Scroll className="w-5 h-5" style={style} />;
      case "GraduationCap":
        return <GraduationCap className="w-5 h-5" style={style} />;
      default:
        return <Award className="w-5 h-5" style={style} />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.72)" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.97 }}
        className="paper-bg w-full max-w-2xl p-5 sm:p-6 space-y-6 my-auto max-h-[90dvh] rounded-t-3xl sm:rounded-2xl overflow-y-auto pb-safe custom-scrollbar"
      >
        <div
          className="flex items-center justify-between border-b pb-4"
          style={{ borderColor: "var(--border-color)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="p-2.5 border shrink-0"
              style={{
                backgroundColor: "var(--bg-tertiary)",
                borderColor: "var(--border-color)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              <Sparkles className="w-5 h-5" style={{ color: "var(--theme-accent)" }} />
            </div>
            <div>
              <h2 className="text-lg font-black uppercase tracking-tight font-display">
                Museum Milestones
              </h2>
              <p className="text-xs font-mono tabular-nums" style={{ color: "var(--text-muted)" }}>
                Unlocked {completedCount} / {achievements.length} · {earnedXp.toLocaleString()} /{" "}
                {totalXp.toLocaleString()} Archive XP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 border transition-colors cursor-pointer"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-color)",
              color: "var(--text-secondary)",
              borderRadius: "var(--btn-radius)",
            }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overall Completion Bar */}
        <div
          className="p-4 border space-y-2"
          style={{
            backgroundColor: "var(--bg-secondary)",
            borderColor: "var(--border-color)",
            borderRadius: "var(--btn-radius)",
          }}
        >
          <div className="flex justify-between text-xs font-bold font-mono tabular-nums">
            <span className="uppercase" style={{ color: "var(--theme-accent)" }}>
              Archive Completion
            </span>
            <span>{pct}%</span>
          </div>
          <div
            className="w-full h-2.5 overflow-hidden border"
            style={{
              backgroundColor: "var(--bg-primary)",
              borderColor: "var(--border-color)",
              borderRadius: "var(--btn-radius)",
            }}
          >
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${pct}%`,
                backgroundColor: "var(--theme-accent)",
              }}
            />
          </div>
        </div>

        {/* Achievement List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {sortedAchievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-3.5 border flex items-start gap-3 transition-colors ${
                ach.unlocked ? "" : "opacity-75"
              }`}
              style={{
                backgroundColor: ach.unlocked ? "var(--bg-secondary)" : "var(--bg-primary)",
                borderColor: ach.unlocked ? "var(--theme-accent)" : "var(--border-color)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              <div
                className="p-2.5 border shrink-0"
                style={{
                  backgroundColor: "var(--bg-tertiary)",
                  borderColor: "var(--border-color)",
                  borderRadius: "var(--btn-radius)",
                }}
              >
                {getIcon(ach.icon, ach.unlocked)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase truncate">{ach.title}</h3>
                  {ach.unlocked ? (
                    <CheckCircle2
                      className="w-4 h-4 shrink-0"
                      style={{ color: "var(--theme-accent)" }}
                    />
                  ) : (
                    <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
                  )}
                </div>
                <p className="text-[10px] mt-1 leading-tight" style={{ color: "var(--text-muted)" }}>
                  {ach.description}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 text-[10px] font-mono tabular-nums">
                  <span style={{ color: ach.unlocked ? "var(--theme-accent)" : "var(--text-muted)" }}>
                    +{ach.rewardXp} XP
                  </span>
                  {!ach.unlocked && (
                    <span style={{ color: "var(--text-muted)" }}>
                      {Math.round(ach.progressPercent)}%
                    </span>
                  )}
                </div>
                {!ach.unlocked && (
                  <div
                    className="mt-1.5 w-full h-1 overflow-hidden"
                    style={{
                      backgroundColor: "var(--bg-tertiary)",
                      borderRadius: "2px",
                    }}
                  >
                    <div
                      className="h-full"
                      style={{
                        width: `${ach.progressPercent}%`,
                        backgroundColor: "var(--theme-accent)",
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div
          className="pt-4 border-t flex justify-end"
          style={{ borderColor: "var(--border-color)" }}
        >
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full sm:w-auto px-6 py-2.5 border font-black text-xs uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: "var(--theme-accent)",
              borderColor: "var(--theme-accent)",
              color: "var(--bg-primary)",
              borderRadius: "var(--btn-radius)",
            }}
          >
            Close Milestones
          </button>
        </div>
      </motion.div>
    </div>
  );
}
