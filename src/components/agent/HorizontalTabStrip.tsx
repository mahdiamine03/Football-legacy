import React, { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { playSound } from "../../utils/audio";

export interface HorizontalTabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number | string;
  icon?: React.ComponentType<{ className?: string }>;
  badgeTone?: "default" | "alert" | "accent";
}

interface HorizontalTabStripProps<T extends string = string> {
  items: HorizontalTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  className?: string;
  variant?: "segmented" | "underline";
  ariaLabel?: string;
}

/**
 * Reusable horizontal tab bar with:
 * - Automatic overflow detection + left/right chevron scroll controls
 * - Mouse-wheel horizontal scrolling on hover
 * - Crisp visible thin themed scrollbar (.tab-scrollbar)
 * - Auto-centering on selection & subtle tab_switch audio feedback
 */
export function HorizontalTabStrip<T extends string = string>({
  items,
  activeId,
  onChange,
  className = "",
  variant = "segmented",
  ariaLabel = "Section tabs",
}: HorizontalTabStripProps<T>) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateScrollState();
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [items.length, updateScrollState]);

  const scrollByAmount = (delta: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: "smooth" });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollerRef.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  };

  return (
    <div className={`relative flex items-center gap-1 min-w-0 ${className}`}>
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollByAmount(-220)}
          aria-label="Scroll tabs left"
          className="shrink-0 w-8 h-8 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors shadow-sm"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}

      <div
        ref={scrollerRef}
        role="tablist"
        aria-label={ariaLabel}
        onWheel={handleWheel}
        className={`flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto tab-scrollbar scroll-smooth ${
          variant === "underline"
            ? "border-b border-[var(--border-color)] pb-1"
            : "p-1 rounded-xl paper-darker border border-[var(--border-color)]"
        }`}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={(e) => {
                if (item.id !== activeId) {
                  playSound("tab_switch");
                }
                onChange(item.id);
                e.currentTarget.scrollIntoView({
                  behavior: "smooth",
                  inline: "center",
                  block: "nearest",
                });
              }}
              className={`min-h-[38px] px-3.5 py-2 text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${
                variant === "underline"
                  ? isActive
                    ? "border-b-2 border-[var(--theme-accent)] text-[var(--text-primary)] font-extrabold -mb-[5px]"
                    : "border-b-2 border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] -mb-[5px]"
                  : isActive
                  ? "rounded-lg bg-[var(--theme-accent)] text-[var(--bg-primary)] font-extrabold shadow-sm"
                  : "rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]"
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
              <span>{item.label}</span>
              {item.count !== undefined && item.count !== "" && (
                <span
                  className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded-md leading-none ${
                    isActive
                      ? "bg-black/15 text-current"
                      : item.badgeTone === "alert"
                      ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                      : "bg-[var(--bg-tertiary)] text-[var(--text-muted)]"
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollByAmount(220)}
          aria-label="Scroll tabs right"
          className="shrink-0 w-8 h-8 rounded-lg paper-bg border border-[var(--border-color)] hover:border-[var(--theme-accent)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors shadow-sm"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
