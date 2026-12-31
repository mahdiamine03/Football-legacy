import React, { useEffect, useRef, useState } from "react";
import { getGameStorage } from "../utils/storage";

export type CursorStyleMode = "fm" | "tactical" | "system";

export const CURSOR_STYLE_STORAGE_KEY = "app_cursor_style";
export const CURSOR_CHANGE_EVENT = "legacy:cursor-change";

type CursorKind =
  | "default"
  | "pointer"
  | "text"
  | "grab"
  | "grabbing"
  | "scroll"
  | "scrolling"
  | "not-allowed";

interface NativeCursorValue {
  fallbackRule: string;
  imageSetRule: string;
}

type CursorCssSet = Record<CursorKind, NativeCursorValue>;

const cssSetCache = new Map<string, CursorCssSet>();
const STYLE_TAG_ID = "fm-native-hardware-cursor-css";

export function getSavedCursorStyle(): CursorStyleMode {
  try {
    const raw = getGameStorage().getItem(CURSOR_STYLE_STORAGE_KEY);
    if (raw === "fm" || raw === "tactical" || raw === "system") {
      return raw;
    }
    if (raw === "minimal") {
      return "tactical";
    }
  } catch {
    // ignore storage errors
  }
  return "fm";
}

export function setSavedCursorStyle(mode: CursorStyleMode) {
  try {
    getGameStorage().setItem(CURSOR_STYLE_STORAGE_KEY, mode);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(
    new CustomEvent<CursorStyleMode>(CURSOR_CHANGE_EVENT, { detail: mode }),
  );
}

function getThemeAccentColor(): string {
  try {
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue("--theme-accent").trim();
    if (accent) return accent;
  } catch {
    // ignore computed style errors
  }
  return "#b45309";
}

function renderPngRect(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): string {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  draw(ctx);
  ctx.restore();
  try {
    return canvas.toDataURL("image/png");
  } catch {
    return "";
  }
}

function buildNativeCursorValue(
  width: number,
  height: number,
  hx: number,
  hy: number,
  fallbackKeyword: string,
  draw: (ctx: CanvasRenderingContext2D) => void,
): NativeCursorValue {
  // Tightly cropped CSS-px canvas (well under Chromium's 32x32 hardware limit)
  // prevents right-edge overhang and iframe cursor fallback near scrollbars.
  const png1x = renderPngRect(width, height, draw);
  const fallbackRule = `url("${png1x}") ${hx} ${hy}, ${fallbackKeyword}`;
  return { fallbackRule, imageSetRule: fallbackRule };
}

function drawFmArrow(ctx: CanvasRenderingContext2D, accent: string) {
  ctx.save();
  ctx.translate(1.0, 1.2);
  ctx.beginPath();
  ctx.moveTo(2.0, 1.5);
  ctx.lineTo(2.0, 18.5);
  ctx.lineTo(6.4, 14.3);
  ctx.lineTo(9.8, 20.6);
  ctx.lineTo(12.2, 19.4);
  ctx.lineTo(8.9, 13.1);
  ctx.lineTo(15.0, 12.8);
  ctx.closePath();
  ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(2.0, 1.5);
  ctx.lineTo(2.0, 18.5);
  ctx.lineTo(6.4, 14.3);
  ctx.lineTo(9.8, 20.6);
  ctx.lineTo(12.2, 19.4);
  ctx.lineTo(8.9, 13.1);
  ctx.lineTo(15.0, 12.8);
  ctx.closePath();
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 1.45;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#0f172a";
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(3.7, 4.8);
  ctx.lineTo(3.7, 13.4);
  ctx.lineTo(6.2, 11.1);
  ctx.lineTo(10.9, 10.9);
  ctx.closePath();
  ctx.fillStyle = accent;
  ctx.fill();
}

function drawTacticalArrow(ctx: CanvasRenderingContext2D, accent: string) {
  ctx.beginPath();
  ctx.moveTo(1.8, 1.5);
  ctx.lineTo(16.2, 11.9);
  ctx.lineTo(9.9, 12.9);
  ctx.lineTo(12.8, 19.6);
  ctx.lineTo(10.4, 20.7);
  ctx.lineTo(7.5, 14.0);
  ctx.lineTo(2.7, 17.7);
  ctx.closePath();
  ctx.fillStyle = "#0f172a";
  ctx.fill();
  ctx.lineWidth = 1.35;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(3.8, 3.6, 1.45, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawFmHand(
  ctx: CanvasRenderingContext2D,
  accent: string,
  darkMode = false,
) {
  const fillCol = darkMode ? "#0f172a" : "#ffffff";
  const strokeCol = darkMode ? "#ffffff" : "#0f172a";

  ctx.save();
  ctx.translate(1.0, 1.1);
  ctx.beginPath();
  ctx.moveTo(7.2, 1.8);
  ctx.lineTo(7.2, 11.0);
  ctx.lineTo(4.9, 9.4);
  ctx.quadraticCurveTo(3.4, 8.7, 2.7, 10.1);
  ctx.quadraticCurveTo(2.3, 11.2, 3.4, 12.2);
  ctx.lineTo(7.2, 17.0);
  ctx.quadraticCurveTo(8.3, 18.6, 10.2, 18.6);
  ctx.lineTo(14.3, 18.6);
  ctx.quadraticCurveTo(17.0, 18.6, 17.3, 15.6);
  ctx.lineTo(17.7, 10.1);
  ctx.quadraticCurveTo(17.7, 8.4, 16.1, 8.4);
  ctx.quadraticCurveTo(15.2, 8.4, 14.7, 9.0);
  ctx.quadraticCurveTo(14.3, 7.5, 12.8, 7.5);
  ctx.quadraticCurveTo(12.0, 7.5, 11.4, 8.0);
  ctx.quadraticCurveTo(11.0, 6.6, 9.6, 6.6);
  ctx.lineTo(9.1, 6.6);
  ctx.lineTo(9.1, 3.4);
  ctx.quadraticCurveTo(9.1, 1.8, 7.2, 1.8);
  ctx.closePath();
  ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, 7.4, 18.1, 8.6, 3.3, 1.2);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = strokeCol;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(7.3, 2.0);
  ctx.quadraticCurveTo(5.9, 2.0, 5.9, 3.6);
  ctx.lineTo(5.9, 11.0);
  ctx.lineTo(4.4, 9.5);
  ctx.quadraticCurveTo(3.1, 8.6, 2.2, 9.7);
  ctx.quadraticCurveTo(1.6, 10.8, 2.8, 12.0);
  ctx.lineTo(6.9, 17.1);
  ctx.quadraticCurveTo(8.0, 18.5, 9.9, 18.5);
  ctx.lineTo(14.0, 18.5);
  ctx.quadraticCurveTo(16.7, 18.5, 17.0, 15.5);
  ctx.lineTo(17.4, 10.0);
  ctx.quadraticCurveTo(17.4, 8.4, 15.9, 8.4);
  ctx.quadraticCurveTo(15.0, 8.4, 14.5, 9.0);
  ctx.quadraticCurveTo(14.2, 7.5, 12.7, 7.5);
  ctx.quadraticCurveTo(11.8, 7.5, 11.3, 8.1);
  ctx.quadraticCurveTo(10.9, 6.6, 9.6, 6.6);
  ctx.lineTo(8.9, 6.6);
  ctx.lineTo(8.9, 3.6);
  ctx.quadraticCurveTo(8.9, 2.0, 7.3, 2.0);
  ctx.closePath();
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.lineJoin = "round";
  ctx.strokeStyle = strokeCol;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(11.4, 8.3);
  ctx.lineTo(11.4, 12.7);
  ctx.moveTo(14.5, 9.1);
  ctx.lineTo(14.4, 13.0);
  ctx.lineWidth = 1.1;
  ctx.lineCap = "round";
  ctx.strokeStyle = strokeCol;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(7.4, 3.9, 0.9, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
}

function drawTextBeam(ctx: CanvasRenderingContext2D, accent: string) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const drawPaths = () => {
    ctx.beginPath();
    ctx.moveTo(3, 3);
    ctx.lineTo(11, 3);
    ctx.moveTo(7, 3);
    ctx.lineTo(7, 19);
    ctx.moveTo(3, 19);
    ctx.lineTo(11, 19);
  };

  drawPaths();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();

  drawPaths();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#0f172a";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(7, 11, 1.3, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
}

function drawGrabHand(
  ctx: CanvasRenderingContext2D,
  accent: string,
  grabbing = false,
) {
  roundRectPath(ctx, 5.2, 17.8, 8.6, 2.7, 1);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "#0f172a";
  ctx.stroke();

  ctx.beginPath();
  if (grabbing) {
    ctx.moveTo(5.0, 10.4);
    ctx.lineTo(5.0, 8.4);
    ctx.quadraticCurveTo(6.3, 6.8, 7.8, 8.2);
    ctx.quadraticCurveTo(9.1, 6.4, 10.7, 8.0);
    ctx.quadraticCurveTo(12.1, 6.6, 13.6, 8.2);
    ctx.quadraticCurveTo(15.0, 7.3, 15.8, 9.2);
    ctx.lineTo(15.8, 14.2);
    ctx.quadraticCurveTo(15.6, 17.8, 11.6, 17.8);
    ctx.lineTo(7.6, 17.8);
    ctx.quadraticCurveTo(4.6, 17.8, 3.2, 13.7);
    ctx.quadraticCurveTo(2.5, 11.8, 4.0, 11.3);
    ctx.closePath();
  } else {
    ctx.moveTo(5.2, 10.2);
    ctx.lineTo(5.2, 5.6);
    ctx.quadraticCurveTo(6.5, 4.2, 7.8, 5.6);
    ctx.lineTo(7.8, 9.4);
    ctx.lineTo(7.8, 4.5);
    ctx.quadraticCurveTo(9.2, 3.0, 10.6, 4.5);
    ctx.lineTo(10.6, 9.4);
    ctx.lineTo(10.6, 5.2);
    ctx.quadraticCurveTo(12.0, 3.7, 13.3, 5.2);
    ctx.lineTo(13.3, 9.7);
    ctx.lineTo(13.3, 6.8);
    ctx.quadraticCurveTo(14.6, 5.5, 15.8, 6.8);
    ctx.lineTo(15.8, 14.0);
    ctx.quadraticCurveTo(15.7, 17.8, 11.6, 17.8);
    ctx.lineTo(7.6, 17.8);
    ctx.quadraticCurveTo(4.8, 17.8, 3.1, 13.6);
    ctx.quadraticCurveTo(2.4, 11.7, 4.0, 11.2);
    ctx.closePath();
  }
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#0f172a";
  ctx.stroke();
}

/**
 * Compact 14x20 vertical scroll/drag cursor with hotspot at (8, 10) -> only 6px
 * right overhang so Chromium never clips or reverts to OS cursor on the right-edge scrollbar.
 */
function drawScrollCursor(
  ctx: CanvasRenderingContext2D,
  accent: string,
  active: boolean,
  darkMode: boolean,
) {
  const fill = active ? accent : darkMode ? "#0f172a" : "#ffffff";
  const stroke = darkMode && !active ? "#ffffff" : "#0f172a";

  ctx.beginPath();
  // Up arrowhead
  ctx.moveTo(7, 1.5);
  ctx.lineTo(11.8, 6.5);
  ctx.lineTo(9.0, 6.5);
  ctx.lineTo(9.0, 13.5);
  ctx.lineTo(11.8, 13.5);
  // Down arrowhead
  ctx.lineTo(7, 18.5);
  ctx.lineTo(2.2, 13.5);
  ctx.lineTo(5.0, 13.5);
  ctx.lineTo(5.0, 6.5);
  ctx.lineTo(2.2, 6.5);
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.35;
  ctx.lineJoin = "round";
  ctx.strokeStyle = stroke;
  ctx.stroke();

  // Center grip dot
  ctx.beginPath();
  ctx.arc(7, 10, 1.35, 0, Math.PI * 2);
  ctx.fillStyle = active ? "#ffffff" : accent;
  ctx.fill();
}

function drawNotAllowed(ctx: CanvasRenderingContext2D) {
  drawFmArrow(ctx, "#dc2626");
  ctx.beginPath();
  ctx.arc(16.0, 16.5, 4.4, 0, Math.PI * 2);
  ctx.fillStyle = "#dc2626";
  ctx.fill();
  ctx.lineWidth = 1.35;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(13.7, 14.2);
  ctx.lineTo(18.3, 18.8);
  ctx.lineWidth = 1.55;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();
}

function getCursorCssSet(mode: Exclude<CursorStyleMode, "system">): CursorCssSet {
  const accent = getThemeAccentColor();
  const cacheKey = `${mode}:${accent}`;
  const cached = cssSetCache.get(cacheKey);
  if (cached) return cached;

  const set: CursorCssSet = {
    default: buildNativeCursorValue(18, 22, 2, 2, "default", (ctx) =>
      mode === "tactical"
        ? drawTacticalArrow(ctx, accent)
        : drawFmArrow(ctx, accent),
    ),
    pointer: buildNativeCursorValue(20, 23, 7, 2, "pointer", (ctx) =>
      drawFmHand(ctx, accent, mode === "tactical"),
    ),
    text: buildNativeCursorValue(14, 22, 7, 11, "text", (ctx) =>
      drawTextBeam(ctx, accent),
    ),
    grab: buildNativeCursorValue(18, 22, 9, 11, "grab", (ctx) =>
      drawGrabHand(ctx, accent, false),
    ),
    grabbing: buildNativeCursorValue(18, 22, 9, 11, "grabbing", (ctx) =>
      drawGrabHand(ctx, accent, true),
    ),
    scroll: buildNativeCursorValue(14, 20, 8, 10, "ns-resize", (ctx) =>
      drawScrollCursor(ctx, accent, false, mode === "tactical"),
    ),
    scrolling: buildNativeCursorValue(14, 20, 8, 10, "ns-resize", (ctx) =>
      drawScrollCursor(ctx, accent, true, mode === "tactical"),
    ),
    "not-allowed": buildNativeCursorValue(22, 22, 2, 2, "not-allowed", (ctx) =>
      drawNotAllowed(ctx),
    ),
  };

  cssSetCache.set(cacheKey, set);
  return set;
}

function buildCursorStylesheet(set: CursorCssSet): string {
  const decl = (v: NativeCursorValue) => `cursor: ${v.fallbackRule} !important;`;

  return `
    html, body {
      ${decl(set.default)}
    }
    a, button, [role="button"],
    select, summary, label[for],
    input[type="checkbox"], input[type="radio"],
    input[type="button"], input[type="submit"], input[type="reset"],
    .cursor-pointer {
      ${decl(set.pointer)}
    }
    input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="color"]):not([type="file"]),
    textarea, [contenteditable="true"], .cursor-text {
      ${decl(set.text)}
    }
    input[type="range"], .cursor-grab {
      ${decl(set.grab)}
    }
    .cursor-grabbing {
      ${decl(set.grabbing)}
    }
    [data-fm-scrollbar="track"],
    [data-fm-scrollbar="thumb"] {
      ${decl(set.scroll)}
    }
    [data-fm-scrollbar="dragging"],
    html.fm-dragging-scroll {
      ${decl(set.scrolling)}
    }
    button:disabled,
    [aria-disabled="true"],
    input:disabled, select:disabled, textarea:disabled,
    .cursor-not-allowed {
      ${decl(set["not-allowed"])}
    }
  `;
}

/**
 * Floating hardware-composited DOM scrollbar for #main-scroll-container.
 * Slightly inset from the right iframe boundary with pointer capture and a
 * compact vertical scroll cursor so Chromium never reverts to the OS cursor.
 */
const CustomEdgeScrollbar: React.FC = () => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef<{
    pointerId: number;
    startY: number;
    startScrollTop: number;
    maxScroll: number;
    maxThumbTop: number;
  } | null>(null);

  useEffect(() => {
    const scroller = document.getElementById("main-scroll-container");
    if (!scroller) return;

    scroller.classList.add("fm-hide-native-scroll");
    let rafId = 0;
    let observedChild: Element | null = scroller.firstElementChild;

    let cachedCanScroll = false;
    let cachedMaxScroll = 1;
    let cachedMaxThumbTop = 1;
    let lastThumbH = -1;
    let lastTop = -1;
    const inset = 4;

    const syncThumbPosition = () => {
      rafId = 0;
      const thumb = thumbRef.current;
      if (!cachedCanScroll || !thumb) return;

      const top =
        inset +
        Math.round(
          Math.min(
            cachedMaxThumbTop,
            Math.max(0, (scroller.scrollTop / cachedMaxScroll) * cachedMaxThumbTop),
          ) * 10,
        ) / 10;

      if (top !== lastTop) {
        lastTop = top;
        thumb.style.transform = `translate3d(0, ${top}px, 0)`;
      }
    };

    const measureMetrics = () => {
      const clientH = scroller.clientHeight;
      const scrollH = scroller.scrollHeight;
      const canScroll = scrollH > clientH + 2;
      cachedCanScroll = canScroll;

      setVisible((prev) => (prev === canScroll ? prev : canScroll));

      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (!canScroll || !track || !thumb) return;

      const trackH = Math.max(48, (track.clientHeight || clientH) - inset * 2);
      const thumbH = Math.max(42, Math.round((clientH / scrollH) * trackH));
      cachedMaxScroll = Math.max(1, scrollH - clientH);
      cachedMaxThumbTop = Math.max(1, trackH - thumbH);

      if (thumbH !== lastThumbH) {
        lastThumbH = thumbH;
        thumb.style.height = `${thumbH}px`;
      }
      syncThumbPosition();
    };

    const schedulePositionSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncThumbPosition);
      }
    };

    const scheduleMeasure = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        measureMetrics();
      });
    };

    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(scroller);
    if (observedChild) {
      ro.observe(observedChild);
    }

    // Only watch direct children swaps (route/screen changes); ResizeObserver handles height changes
    // without triggering costly layout reflows on every deep subtree mutation during scrolling.
    const mo = new MutationObserver(() => {
      const nextChild = scroller.firstElementChild;
      if (nextChild !== observedChild) {
        if (observedChild) ro.unobserve(observedChild);
        observedChild = nextChild;
        if (observedChild) ro.observe(observedChild);
        scheduleMeasure();
      }
    });
    mo.observe(scroller, { childList: true });

    measureMetrics();
    scroller.addEventListener("scroll", schedulePositionSync, { passive: true });
    window.addEventListener("resize", scheduleMeasure, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      scroller.classList.remove("fm-hide-native-scroll");
      scroller.classList.remove("fm-has-edge-scroll");
      scroller.removeEventListener("scroll", schedulePositionSync);
      window.removeEventListener("resize", scheduleMeasure);
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  const stopDragging = () => {
    const drag = dragStateRef.current;
    if (drag && trackRef.current) {
      try {
        if (trackRef.current.hasPointerCapture(drag.pointerId)) {
          trackRef.current.releasePointerCapture(drag.pointerId);
        }
      } catch {
        // ignore pointer capture release errors
      }
    }
    dragStateRef.current = null;
    setIsDragging(false);
  };

  useEffect(() => {
    if (!isDragging) {
      document.documentElement.classList.remove("fm-dragging-scroll");
      return;
    }

    document.documentElement.classList.add("fm-dragging-scroll");
    const scroller = document.getElementById("main-scroll-container");

    const onPointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!scroller || !drag) return;
      const deltaY = e.clientY - drag.startY;
      const ratio = drag.maxThumbTop > 0 ? deltaY / drag.maxThumbTop : 0;
      scroller.scrollTop = Math.min(
        drag.maxScroll,
        Math.max(0, drag.startScrollTop + ratio * drag.maxScroll),
      );
    };

    const onPointerUp = () => {
      stopDragging();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("blur", onPointerUp);

    return () => {
      document.documentElement.classList.remove("fm-dragging-scroll");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("blur", onPointerUp);
    };
  }, [isDragging]);

  const startDrag = (
    pointerId: number,
    startY: number,
    startScrollTop: number,
    maxScroll: number,
    maxThumbTop: number,
  ) => {
    dragStateRef.current = {
      pointerId,
      startY,
      startScrollTop,
      maxScroll,
      maxThumbTop,
    };
    try {
      trackRef.current?.setPointerCapture(pointerId);
    } catch {
      // ignore if capture is unsupported
    }
    setIsDragging(true);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.target === thumbRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    const scroller = document.getElementById("main-scroll-container");
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!scroller || !track || !thumb) return;

    const rect = track.getBoundingClientRect();
    const clickY = e.clientY - rect.top - 4;
    const thumbH = thumb.clientHeight || 48;
    const usableH = Math.max(1, rect.height - 8);
    const maxThumbTop = Math.max(1, usableH - thumbH);
    const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
    const ratio = Math.min(1, Math.max(0, (clickY - thumbH / 2) / maxThumbTop));
    const nextScrollTop = ratio * maxScroll;
    scroller.scrollTop = nextScrollTop;
    startDrag(e.pointerId, e.clientY, nextScrollTop, maxScroll, maxThumbTop);
  };

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const scroller = document.getElementById("main-scroll-container");
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!scroller || !track || !thumb) return;

    const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
    const maxThumbTop = Math.max(1, track.clientHeight - 8 - thumb.clientHeight);
    startDrag(e.pointerId, e.clientY, scroller.scrollTop, maxScroll, maxThumbTop);
  };

  return (
    <div
      ref={trackRef}
      data-fm-scrollbar={isDragging ? "dragging" : "track"}
      onPointerDown={handleTrackPointerDown}
      onLostPointerCapture={stopDragging}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      aria-hidden="true"
      className={`hidden sm:block fixed top-1 right-1 bottom-1 w-3 z-[35] rounded-full select-none transition-opacity duration-150 ${
        visible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      style={{
        background:
          isHovered || isDragging
            ? "color-mix(in srgb, var(--bg-secondary) 72%, transparent)"
            : "transparent",
        border:
          isHovered || isDragging
            ? "1px solid color-mix(in srgb, var(--border-color) 55%, transparent)"
            : "1px solid transparent",
      }}
    >
      <div
        ref={thumbRef}
        data-fm-scrollbar={isDragging ? "dragging" : "thumb"}
        onPointerDown={handleThumbPointerDown}
        className="absolute left-[2px] right-[2px] top-0 rounded-full will-change-transform transition-colors duration-150"
        style={{
          height: "64px",
          backgroundColor: isDragging
            ? "var(--theme-accent)"
            : isHovered
              ? "var(--text-muted)"
              : "color-mix(in srgb, var(--text-muted) 45%, var(--border-color))",
        }}
      />
    </div>
  );
};

/**
 * True 0ms-latency OS Hardware Cursor manager.
 * Renders compact 24x24 (1x + 2x image-set) Football Manager cursors directly
 * on the operating system's hardware cursor plane via native CSS `cursor: url()`,
 * with zero JavaScript pointer tracking, zero DOM overlay lag, and full custom
 * cursor styling over the edge scrollbar via CustomEdgeScrollbar.
 */
export const CustomCursor: React.FC = () => {
  const [styleMode, setStyleMode] = useState<CursorStyleMode>(() =>
    getSavedCursorStyle(),
  );

  useEffect(() => {
    const onCursorChange = (e: Event) => {
      const custom = e as CustomEvent<CursorStyleMode>;
      if (
        custom.detail === "fm" ||
        custom.detail === "tactical" ||
        custom.detail === "system"
      ) {
        setStyleMode(custom.detail);
      } else {
        setStyleMode(getSavedCursorStyle());
      }
    };
    window.addEventListener(CURSOR_CHANGE_EVENT, onCursorChange);
    return () =>
      window.removeEventListener(CURSOR_CHANGE_EVENT, onCursorChange);
  }, []);

  useEffect(() => {
    // Ensure legacy DOM-overlay hiding class is never left enabled
    document.documentElement.classList.remove("fm-cursor-active");

    const removeStyleTag = () => {
      const existing = document.getElementById(STYLE_TAG_ID);
      if (existing) existing.remove();
    };

    if (styleMode === "system") {
      removeStyleTag();
      return;
    }

    const applyNativeCursorCss = () => {
      const set = getCursorCssSet(styleMode);
      const cssText = buildCursorStylesheet(set);
      let styleEl = document.getElementById(
        STYLE_TAG_ID,
      ) as HTMLStyleElement | null;
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = STYLE_TAG_ID;
        document.head.appendChild(styleEl);
      }
      if (styleEl.textContent !== cssText) {
        styleEl.textContent = cssText;
      }
    };

    applyNativeCursorCss();

    const observer = new MutationObserver(() => {
      window.setTimeout(applyNativeCursorCss, 0);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      observer.disconnect();
      removeStyleTag();
    };
  }, [styleMode]);

  if (styleMode === "system") return null;

  return <CustomEdgeScrollbar />;
};
