import React, { useState } from "react";
import { motion } from "motion/react";
import { X, Palette, Sparkles, Building2, Crown, Shield, Star, Circle, Users, Check, Volume2, RotateCcw } from "lucide-react";
import { MuseumCustomization } from "../../types/museum";

interface Props {
  customization: MuseumCustomization;
  onSave: (updated: MuseumCustomization) => void;
  onReset?: () => void;
  onClose: () => void;
}

export function MuseumCustomizationModal({ customization, onSave, onReset, onClose }: Props) {
  const [form, setForm] = useState<MuseumCustomization>({ ...customization });

  const wallOptions = [
    { id: "mahogany", name: "Rich Mahogany", color: "#5c2d16", desc: "Classic dark wood finish with warm trims" },
    { id: "obsidian", name: "Obsidian Slate", color: "#0f172a", desc: "Sleek architectural gallery finish" },
    { id: "royal_gold", name: "Royal Gold Velvet", color: "#854d0e", desc: "Gilded walls worthy of football royalty" },
    { id: "white_marble", name: "White Carrara Marble", color: "#e2e8f0", desc: "Bright high-contrast gallery stone" },
    { id: "vintage_wood", name: "Heritage Oak", color: "#451a03", desc: "Classic archival exhibition paneling" },
  ] as const;

  const floorOptions = [
    { id: "dark_marble", name: "Glossy Dark Marble", desc: "Polished marble exhibition floor" },
    { id: "golden_wood", name: "Golden Parquet Hardwood", desc: "Warm luxury wooden floor planks" },
    { id: "polished_slate", name: "Polished Concrete", desc: "Minimalist contemporary gallery floor" },
    { id: "royal_velvet", name: "Crimson Velvet Carpet", desc: "Ceremonial carpet spanning the hall" },
  ] as const;

  const lightingOptions = [
    { id: "warm_gold", name: "Warm Gold Spotlights", swatch: "#d97706" },
    { id: "cool_cyan", name: "Cool Cyan Showcase", swatch: "#0284c7" },
    { id: "neon_showcase", name: "Ultraviolet Gallery Glow", swatch: "#a855f7" },
    { id: "gallery_classic", name: "Classic Studio Daylight", swatch: "#94a3b8" },
  ] as const;

  const logoOptions = [
    { id: "crown", label: "Crown", icon: Crown },
    { id: "shield", label: "Shield", icon: Shield },
    { id: "star", label: "Star", icon: Star },
    { id: "ball", label: "Match Ball", icon: Circle },
  ] as const;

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
              <Palette className="w-5 h-5" style={{ color: "var(--theme-accent)" }} />
            </div>
            <div>
              <h2 className="text-lg font-black uppercase tracking-tight font-display">
                Museum Architecture &amp; Curation
              </h2>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Configure hall finishes, spotlights, and archival nameplate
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

        {/* Museum Title Input */}
        <div className="space-y-2">
          <label
            className="text-xs font-bold uppercase tracking-wider font-mono flex items-center gap-2"
            style={{ color: "var(--theme-accent)" }}
          >
            <Building2 className="w-4 h-4" /> Museum Official Name
          </label>
          <input
            type="text"
            value={form.museumName}
            onChange={(e) => setForm({ ...form, museumName: e.target.value })}
            className="w-full px-4 py-3 border font-bold text-sm focus:outline-none"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-color)",
              color: "var(--text-primary)",
              borderRadius: "var(--btn-radius)",
            }}
            placeholder="e.g. The Golden Era Football Museum"
          />
        </div>

        {/* Museum Emblem Choice */}
        <div className="space-y-2">
          <label
            className="text-xs font-bold uppercase tracking-wider font-mono"
            style={{ color: "var(--text-secondary)" }}
          >
            Museum Emblem
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {logoOptions.map((item) => {
              const IconComp = item.icon;
              const isSelected = form.museumLogo === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setForm({ ...form, museumLogo: item.id })}
                  className="p-3 border flex flex-col items-center gap-2 transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: isSelected ? "var(--bg-tertiary)" : "var(--bg-secondary)",
                    borderColor: isSelected ? "var(--theme-accent)" : "var(--border-color)",
                    color: isSelected ? "var(--theme-accent)" : "var(--text-secondary)",
                    borderRadius: "var(--btn-radius)",
                  }}
                >
                  <IconComp className="w-5 h-5" />
                  <span className="text-[10px] font-bold uppercase">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Wall Style Selection */}
        <div className="space-y-2">
          <label
            className="text-xs font-bold uppercase tracking-wider font-mono"
            style={{ color: "var(--text-secondary)" }}
          >
            Wall Material &amp; Finish
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {wallOptions.map((opt) => {
              const isSelected = form.wallStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setForm({ ...form, wallStyle: opt.id })}
                  className="p-3.5 border text-left flex items-start justify-between transition-colors"
                  style={{
                    backgroundColor: isSelected ? "var(--bg-tertiary)" : "var(--bg-secondary)",
                    borderColor: isSelected ? "var(--theme-accent)" : "var(--border-color)",
                    borderRadius: "var(--btn-radius)",
                  }}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 border shrink-0"
                        style={{
                          backgroundColor: opt.color,
                          borderColor: "var(--border-color)",
                          borderRadius: "2px",
                        }}
                      />
                      <p className="text-xs font-bold uppercase">{opt.name}</p>
                    </div>
                    <p className="text-[10px] mt-1" style={{ color: "var(--text-muted)" }}>
                      {opt.desc}
                    </p>
                  </div>
                  {isSelected && (
                    <Check
                      className="w-4 h-4 shrink-0"
                      style={{ color: "var(--theme-accent)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Floor Material Selection */}
        <div className="space-y-2">
          <label
            className="text-xs font-bold uppercase tracking-wider font-mono"
            style={{ color: "var(--text-secondary)" }}
          >
            Floor Material
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {floorOptions.map((opt) => {
              const isSelected = form.floorStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setForm({ ...form, floorStyle: opt.id })}
                  className="p-3 border text-left flex items-center justify-between transition-colors"
                  style={{
                    backgroundColor: isSelected ? "var(--bg-tertiary)" : "var(--bg-secondary)",
                    borderColor: isSelected ? "var(--theme-accent)" : "var(--border-color)",
                    borderRadius: "var(--btn-radius)",
                  }}
                >
                  <div>
                    <p className="text-xs font-bold uppercase">{opt.name}</p>
                    <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {opt.desc}
                    </p>
                  </div>
                  {isSelected && (
                    <Check
                      className="w-4 h-4 shrink-0"
                      style={{ color: "var(--theme-accent)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lighting & Visitor Density */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label
              className="text-xs font-bold uppercase tracking-wider font-mono flex items-center gap-2"
              style={{ color: "var(--text-secondary)" }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--theme-accent)" }} />{" "}
              Spotlight Lighting
            </label>
            <div className="space-y-1.5">
              {lightingOptions.map((opt) => {
                const isSelected = form.lightingTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm({ ...form, lightingTheme: opt.id })}
                    className="w-full p-2.5 border text-xs font-bold uppercase text-left transition-colors flex items-center justify-between"
                    style={{
                      backgroundColor: isSelected ? "var(--bg-tertiary)" : "var(--bg-secondary)",
                      borderColor: isSelected ? "var(--theme-accent)" : "var(--border-color)",
                      color: isSelected ? "var(--theme-accent)" : "var(--text-secondary)",
                      borderRadius: "var(--btn-radius)",
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 inline-block"
                        style={{ backgroundColor: opt.swatch, borderRadius: "2px" }}
                      />
                      {opt.name}
                    </span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5" style={{ color: "var(--theme-accent)" }} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div
              className="p-3.5 border space-y-2"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-color)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" style={{ color: "var(--theme-accent)" }} />
                <p className="text-xs font-bold uppercase">Visitor Attendance</p>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold">
                {(["low", "auto", "high"] as const).map((density) => {
                  const active = form.visitorDensity === density;
                  return (
                    <button
                      key={density}
                      type="button"
                      onClick={() => setForm({ ...form, visitorDensity: density })}
                      className="py-1.5 border uppercase transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? "var(--theme-accent)" : "var(--bg-primary)",
                        borderColor: active ? "var(--theme-accent)" : "var(--border-color)",
                        color: active ? "var(--bg-primary)" : "var(--text-secondary)",
                        borderRadius: "var(--btn-radius)",
                      }}
                    >
                      {density}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className="p-3.5 border flex items-center justify-between gap-3"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-color)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 shrink-0" style={{ color: "var(--theme-accent)" }} />
                  <p className="text-xs font-bold uppercase truncate">Gallery Audio Cues</p>
                </div>
                <p className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                  Subtle tactile chimes when touring wings
                </p>
              </div>
              <button
                type="button"
                onClick={() => setForm({ ...form, bgMusicEnabled: !form.bgMusicEnabled })}
                className="px-3 py-1.5 border text-[10px] font-black uppercase tracking-wider shrink-0 cursor-pointer"
                style={{
                  backgroundColor: form.bgMusicEnabled ? "var(--theme-accent)" : "var(--bg-primary)",
                  borderColor: form.bgMusicEnabled ? "var(--theme-accent)" : "var(--border-color)",
                  color: form.bgMusicEnabled ? "var(--bg-primary)" : "var(--text-secondary)",
                  borderRadius: "var(--btn-radius)",
                }}
              >
                {form.bgMusicEnabled ? "ON" : "OFF"}
              </button>
            </div>
          </div>
        </div>

        <div
          className="pt-4 border-t flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3"
          style={{ borderColor: "var(--border-color)" }}
        >
          <div>
            {onReset && (
              <button
                type="button"
                onClick={() => {
                  onReset();
                  onClose();
                }}
                className="min-h-[44px] w-full sm:w-auto px-3.5 py-2.5 border font-bold text-xs uppercase flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-color)",
                  color: "var(--text-muted)",
                  borderRadius: "var(--btn-radius)",
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
            )}
          </div>
          <div className="flex flex-col-reverse sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2.5 border font-bold text-xs uppercase whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-color)",
                color: "var(--text-secondary)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(form);
                onClose();
              }}
              className="min-h-[44px] px-6 py-2.5 border font-black text-xs uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: "var(--theme-accent)",
                borderColor: "var(--theme-accent)",
                color: "var(--bg-primary)",
                borderRadius: "var(--btn-radius)",
              }}
            >
              Apply Museum Design
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
