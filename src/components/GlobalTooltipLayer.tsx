import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface TooltipState {
  text: string;
  targetRect: DOMRect;
  placement: "top" | "bottom";
  x: number;
  y: number;
  arrowX: number;
}

const DWELL_DELAY_MS = 780;
const GLIDE_DELAY_MS = 480;
const GLIDE_WINDOW_MS = 260;
const STILLNESS_THRESHOLD_PX = 4;
const VIEWPORT_MARGIN = 12;
const TARGET_GAP = 10;

function extractTooltipText(el: HTMLElement): string | null {
  const rawTitle = el.getAttribute("title");
  if (rawTitle && rawTitle.trim().length > 0) {
    const clean = rawTitle.trim();
    el.dataset.flTooltip = clean;
    el.removeAttribute("title");
    return clean;
  }
  const explicit = el.getAttribute("data-tooltip") || el.dataset.flTooltip;
  if (explicit && explicit.trim().length > 0) {
    return explicit.trim();
  }
  return null;
}

function findTooltipTarget(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null;
  let cur: Element | null = node;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    if (cur instanceof HTMLElement) {
      const hasTitle = cur.hasAttribute("title") && (cur.getAttribute("title")?.trim().length ?? 0) > 0;
      const hasData =
        (cur.hasAttribute("data-tooltip") && (cur.getAttribute("data-tooltip")?.trim().length ?? 0) > 0) ||
        Boolean(cur.dataset.flTooltip && cur.dataset.flTooltip.trim().length > 0);
      if (hasTitle || hasData) {
        return cur;
      }
    }
    cur = cur.parentElement;
  }
  return null;
}

function parseTooltipContent(text: string): { lead: string | null; body: string } {
  const emDashIdx = text.indexOf(" — ");
  if (emDashIdx > 0 && emDashIdx < 48) {
    return {
      lead: text.slice(0, emDashIdx).trim(),
      body: text.slice(emDashIdx + 3).trim(),
    };
  }
  const colonIdx = text.indexOf(": ");
  if (colonIdx > 0 && colonIdx < 36 && text.length > 48) {
    return {
      lead: text.slice(0, colonIdx).trim(),
      body: text.slice(colonIdx + 2).trim(),
    };
  }
  return { lead: null, body: text };
}

export const GlobalTooltipLayer: React.FC = () => {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [visible, setVisible] = useState(false);

  const activeElRef = useRef<HTMLElement | null>(null);
  const visibleRef = useRef(false);
  const showTimerRef = useRef<number | null>(null);
  const lastClosedAtRef = useRef<number>(0);
  const lastPointerPosRef = useRef<{ x: number; y: number } | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const clearTimer = () => {
      if (showTimerRef.current !== null) {
        window.clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
    };

    const hideTooltip = () => {
      if (
        !activeElRef.current &&
        !visibleRef.current &&
        showTimerRef.current === null &&
        lastPointerPosRef.current === null
      ) {
        return;
      }
      clearTimer();
      if (visibleRef.current) {
        lastClosedAtRef.current = Date.now();
      }
      visibleRef.current = false;
      activeElRef.current = null;
      lastPointerPosRef.current = null;
      setVisible(false);
      setTooltip(null);
    };

    const scheduleReveal = (el: HTMLElement, text: string, delay: number) => {
      clearTimer();
      showTimerRef.current = window.setTimeout(() => {
        if (activeElRef.current !== el || !document.body.contains(el)) return;
        const freshText = extractTooltipText(el) || text;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;

        visibleRef.current = true;
        setTooltip({
          text: freshText,
          targetRect: rect,
          placement: "top",
          x: rect.left + rect.width / 2,
          y: rect.top - TARGET_GAP,
          arrowX: 0,
        });
        setVisible(true);
      }, delay);
    };

    const showForElement = (el: HTMLElement, immediate = false) => {
      const text = extractTooltipText(el);
      if (!text) return;

      // Suppress native titles on any ancestor as well so the OS popup never overlaps
      let ancestor: HTMLElement | null = el.parentElement;
      while (ancestor && ancestor !== document.body) {
        if (ancestor.hasAttribute("title") && (ancestor.getAttribute("title")?.trim().length ?? 0) > 0) {
          ancestor.dataset.flTooltip = ancestor.getAttribute("title")!.trim();
          ancestor.removeAttribute("title");
        }
        ancestor = ancestor.parentElement;
      }

      if (activeElRef.current === el && visibleRef.current) {
        return;
      }

      clearTimer();
      if (visibleRef.current) {
        lastClosedAtRef.current = Date.now();
        visibleRef.current = false;
        setVisible(false);
        setTooltip(null);
      }

      activeElRef.current = el;

      const recentlyOpen = Date.now() - lastClosedAtRef.current < GLIDE_WINDOW_MS;
      const delay = immediate ? 180 : recentlyOpen ? GLIDE_DELAY_MS : DWELL_DELAY_MS;
      scheduleReveal(el, text, delay);
    };

    const handlePointerOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const target = findTooltipTarget(e.target);
      if (!target) {
        if (activeElRef.current) hideTooltip();
        return;
      }
      if (target !== activeElRef.current) {
        lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
        showForElement(target, false);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const el = activeElRef.current;
      if (!el || visibleRef.current) return;

      const prev = lastPointerPosRef.current;
      if (!prev) {
        lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
        return;
      }

      const moved = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
      if (moved >= STILLNESS_THRESHOLD_PX) {
        lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
        const text = extractTooltipText(el);
        if (text) {
          scheduleReveal(el, text, DWELL_DELAY_MS);
        }
      }
    };

    const handlePointerOut = (e: PointerEvent) => {
      if (!activeElRef.current) return;
      const nextTarget = findTooltipTarget(e.relatedTarget);
      if (nextTarget === activeElRef.current) return;
      if (e.relatedTarget instanceof Node && activeElRef.current.contains(e.relatedTarget)) {
        return;
      }
      hideTooltip();
    };

    const handleFocusIn = (e: FocusEvent) => {
      // Only show tooltip on keyboard focus-visible to avoid lingering after clicks
      const target = findTooltipTarget(e.target);
      if (!target) return;
      try {
        if (target.matches(":focus-visible")) {
          showForElement(target, true);
        }
      } catch {
        // ignore unsupported pseudo-class
      }
    };

    const handleFocusOut = () => {
      hideTooltip();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") hideTooltip();
    };

    document.addEventListener("pointerover", handlePointerOver, true);
    document.addEventListener("pointermove", handlePointerMove, true);
    document.addEventListener("pointerout", handlePointerOut, true);
    document.addEventListener("pointerdown", hideTooltip, true);
    document.addEventListener("focusin", handleFocusIn, true);
    document.addEventListener("focusout", handleFocusOut, true);
    document.addEventListener("scroll", hideTooltip, { capture: true, passive: true });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("blur", hideTooltip);
    window.addEventListener("resize", hideTooltip);

    return () => {
      clearTimer();
      document.removeEventListener("pointerover", handlePointerOver, true);
      document.removeEventListener("pointermove", handlePointerMove, true);
      document.removeEventListener("pointerout", handlePointerOut, true);
      document.removeEventListener("pointerdown", hideTooltip, true);
      document.removeEventListener("focusin", handleFocusIn, true);
      document.removeEventListener("focusout", handleFocusOut, true);
      document.removeEventListener("scroll", hideTooltip, true);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("blur", hideTooltip);
      window.removeEventListener("resize", hideTooltip);
    };
  }, []);

  useLayoutEffect(() => {
    if (!tooltip || !boxRef.current) return;
    const boxRect = boxRef.current.getBoundingClientRect();
    const { targetRect } = tooltip;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const targetCenterX = targetRect.left + targetRect.width / 2;

    let placement: "top" | "bottom" = "top";
    let top = targetRect.top - boxRect.height - TARGET_GAP;

    if (top < VIEWPORT_MARGIN) {
      const belowTop = targetRect.bottom + TARGET_GAP;
      if (belowTop + boxRect.height <= vh - VIEWPORT_MARGIN || targetRect.top < vh - targetRect.bottom) {
        placement = "bottom";
        top = Math.min(vh - boxRect.height - VIEWPORT_MARGIN, belowTop);
      } else {
        top = VIEWPORT_MARGIN;
      }
    }

    let left = targetCenterX - boxRect.width / 2;
    left = Math.max(VIEWPORT_MARGIN, Math.min(vw - boxRect.width - VIEWPORT_MARGIN, left));

    const arrowX = Math.max(14, Math.min(boxRect.width - 14, targetCenterX - left));

    if (
      Math.abs(tooltip.x - left) > 0.5 ||
      Math.abs(tooltip.y - top) > 0.5 ||
      tooltip.placement !== placement ||
      Math.abs(tooltip.arrowX - arrowX) > 0.5
    ) {
      setTooltip((prev) =>
        prev
          ? {
              ...prev,
              placement,
              x: left,
              y: top,
              arrowX,
            }
          : null,
      );
    }
  }, [tooltip]);

  if (!tooltip || !visible || typeof document === "undefined") {
    return null;
  }

  const { lead, body } = parseTooltipContent(tooltip.text);
  const isCompactSingleLine = !lead && body.length <= 36;

  return createPortal(
    <div
      ref={boxRef}
      role="tooltip"
      style={{
        left: `${Math.round(tooltip.x)}px`,
        top: `${Math.round(tooltip.y)}px`,
      }}
      className="fixed z-[10000] pointer-events-none select-none animate-in fade-in zoom-in-95 duration-150"
    >
      <div
        className={`relative rounded-xl bg-slate-950/98 dark:bg-slate-900/98 text-slate-50 border border-white/15 shadow-[0_14px_34px_-8px_rgba(2,6,23,0.62)] ring-1 ring-black/20 ${
          isCompactSingleLine ? "px-3 py-1.5 whitespace-nowrap" : "px-3.5 py-2.5 max-w-[275px]"
        }`}
      >
        {lead ? (
          <div className="space-y-0.5">
            <div className="text-[12px] font-bold tracking-[0.01em] text-white leading-snug">
              {lead}
            </div>
            <div className="text-[11.5px] font-medium text-slate-300 leading-relaxed">
              {body}
            </div>
          </div>
        ) : (
          <div className="text-[12px] font-medium tracking-[0.01em] text-slate-100 leading-relaxed">
            {body}
          </div>
        )}

        {/* Directional Caret */}
        <span
          aria-hidden="true"
          style={{ left: `${Math.round(tooltip.arrowX)}px` }}
          className={`absolute -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-slate-950/95 dark:bg-slate-900/98 border-white/15 ${
            tooltip.placement === "top"
              ? "-bottom-[5px] border-r border-b"
              : "-top-[5px] border-l border-t"
          }`}
        />
      </div>
    </div>,
    document.body,
  );
};
