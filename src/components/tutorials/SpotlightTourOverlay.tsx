import React, { useEffect, useState, useCallback, useRef, useMemo, useId } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  ArrowUpRight,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { TutorialId } from "../../utils/tutorials";
import { useTutorial } from "./TutorialContext";
import {
  NarrationRate,
  NarrationSegment,
  speakNarrationSegments,
  pauseNarration,
  resumeNarration,
  stopNarration,
  primeNarrationOnGesture,
} from "../../utils/tutorialNarration";
import { playSound } from "../../utils/audio";

export interface SpotlightCallout {
  id: string;
  label: string;
  targetSelector: string;
  detail: string;
  spoken?: string;
}

export interface SpotlightStep {
  id: string;
  targetSelector?: string;
  title: string;
  pageLabel: string;
  description: string;
  highlights?: string[];
  callouts?: SpotlightCallout[];
  spokenTitle?: string;
  spokenDescription?: string;
  spokenHighlights?: string[];
  placement?: "top" | "bottom" | "left" | "right" | "center";
  onEnter?: () => void;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface TourIntroConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  spokenTitle?: string;
  spokenSubtitle?: string;
  highlights?: Array<{ label: string; detail: string; spoken?: string }>;
  startLabel?: string;
  skipLabel?: string;
}

interface SpotlightTourOverlayProps {
  tourId: TutorialId;
  tourTitle: string;
  steps: SpotlightStep[];
  intro?: TourIntroConfig;
  onFinish?: () => void;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface RowOffset {
  top: number;
  height: number;
}

type ResolvedSide = "top" | "bottom" | "left" | "right" | "center";

const PADDING = 6;
const GAP = 14;
const VIEWPORT_MARGIN = 22;
const SPEED_OPTIONS: NarrationRate[] = [0.85, 1, 1.15, 1.3];

function clamp(val: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.max(min, Math.min(max, val));
}

function findVisibleElement(selectorList: string): HTMLElement | null {
  const selectors = selectorList
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const sel of selectors) {
    const candidates = Array.from(document.querySelectorAll<HTMLElement>(sel));
    const visible = candidates.find((el) => {
      const r = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      return (
        r.width > 4 &&
        r.height > 4 &&
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        parseFloat(style.opacity || "1") > 0
      );
    });
    if (visible) return visible;
  }
  return null;
}

function rectFromElement(el: HTMLElement, vw: number, vh: number, pad = PADDING): RectBox {
  const rect = el.getBoundingClientRect();
  const top = clamp(rect.top - pad, 4, vh - 12);
  const left = clamp(rect.left - pad, 4, vw - 22);
  const right = clamp(rect.right + pad, left + 16, vw - 10);
  const bottom = clamp(rect.bottom + pad, top + 16, vh - 4);
  return {
    top,
    left,
    width: right - left,
    height: bottom - top,
  };
}

function getOverlapArea(a: RectBox, b: RectBox): number {
  const xOverlap = Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left));
  const yOverlap = Math.max(0, Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top));
  return xOverlap * yOverlap;
}

const SpeakingEqualizer: React.FC = () => (
  <span
    aria-hidden="true"
    className="inline-flex items-end gap-[2px] h-3 w-3 shrink-0 justify-center"
  >
    <span
      className="narration-eq-bar w-[2px] h-full rounded-xs"
      style={{ backgroundColor: "currentColor" }}
    />
    <span
      className="narration-eq-bar w-[2px] h-full rounded-xs"
      style={{ backgroundColor: "currentColor" }}
    />
    <span
      className="narration-eq-bar w-[2px] h-full rounded-xs"
      style={{ backgroundColor: "currentColor" }}
    />
  </span>
);

export const SpotlightTourOverlay: React.FC<SpotlightTourOverlayProps> = ({
  tourId,
  tourTitle,
  steps,
  intro,
  onFinish,
}) => {
  const maskUid = useId().replace(/:/g, "");
  const {
    activeTour,
    activeTourSource,
    completeTour,
    narrationPrefs,
    narrationState,
    narrationVoices,
    updateNarrationPrefs,
  } = useTutorial();
  const isOpen = activeTour === tourId && steps.length > 0;

  const [showIntro, setShowIntro] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [calloutRects, setCalloutRects] = useState<Array<RectBox | null>>([]);
  const [hoveredCalloutIdx, setHoveredCalloutIdx] = useState<number | null>(null);
  const [pinnedCalloutIdx, setPinnedCalloutIdx] = useState<number | null>(null);
  const [arrowsReady, setArrowsReady] = useState(true);
  const [rowOffsets, setRowOffsets] = useState<Array<RowOffset | null>>([]);
  const [viewport, setViewport] = useState({
    w: typeof window !== "undefined" ? window.innerWidth : 1280,
    h: typeof window !== "undefined" ? window.innerHeight : 800,
  });
  const [cardSize, setCardSize] = useState({ w: 372, h: 240 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showVoiceControls, setShowVoiceControls] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const cardBodyRef = useRef<HTMLDivElement | null>(null);
  const calloutRowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafRef = useRef<number | null>(null);
  const lastStepKeyRef = useRef<string | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const gestureSpokenKeyRef = useRef<string | null>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const currentStep =
    steps[clamp(stepIndex, 0, Math.max(0, steps.length - 1))];

  const clearAutoAdvanceTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const buildSegmentsForView = useCallback(
    (targetShowIntro: boolean, targetStepIdx: number): NarrationSegment[] => {
      if (targetShowIntro && intro) {
        const segs: NarrationSegment[] = [
          { id: "intro-title", text: intro.spokenTitle || intro.title },
          { id: "intro-subtitle", text: intro.spokenSubtitle || intro.subtitle },
        ];
        if (intro.highlights && intro.highlights.length > 0) {
          intro.highlights.forEach((h, idx) => {
            const cleanLabel = h.label.replace(/^\d+\.\s*/, "");
            segs.push({
              id: `intro-highlight-${idx}`,
              text:
                h.spoken ||
                `For ${cleanLabel}, ${h.detail.charAt(0).toLowerCase()}${h.detail.slice(1)}`,
            });
          });
        }
        return segs;
      }

      const step = steps[clamp(targetStepIdx, 0, Math.max(0, steps.length - 1))];
      if (!step) return [];
      const segs: NarrationSegment[] = [
        { id: "step-title", text: step.spokenTitle || step.title },
        { id: "step-desc", text: step.spokenDescription || step.description },
      ];
      if (step.callouts && step.callouts.length > 0) {
        step.callouts.forEach((c, idx) => {
          segs.push({
            id: `step-callout-${idx}`,
            text: c.spoken || `${c.label}: ${c.detail}`,
          });
        });
      } else if (step.highlights && step.highlights.length > 0) {
        step.highlights.slice(0, 3).forEach((item, idx) => {
          segs.push({
            id: `step-highlight-${idx}`,
            text: step.spokenHighlights?.[idx] || item,
          });
        });
      }
      return segs;
    },
    [intro, steps],
  );

  // Build natural, conversational narration segments for either Intro or current Step
  const activeNarrationSegments = useMemo<NarrationSegment[]>(() => {
    if (!isOpen) return [];
    return buildSegmentsForView(showIntro, stepIndex);
  }, [isOpen, showIntro, stepIndex, buildSegmentsForView]);

  const activeSegmentsRef = useRef<NarrationSegment[]>([]);
  activeSegmentsRef.current = activeNarrationSegments;

  const autoAdvanceConfigRef = useRef({
    showIntro,
    autoAdvance: narrationPrefs.autoAdvance,
    stepIndex,
    totalSteps: steps.length,
    supported: narrationState.supported,
    enabled: narrationPrefs.enabled,
    isOpen,
  });
  autoAdvanceConfigRef.current = {
    showIntro,
    autoAdvance: narrationPrefs.autoAdvance,
    stepIndex,
    totalSteps: steps.length,
    supported: narrationState.supported,
    enabled: narrationPrefs.enabled,
    isOpen,
  };

  const speakViewDirect = useCallback(
    (
      segs: NarrationSegment[],
      targetShowIntro: boolean,
      targetStepIdx: number,
      force = false,
    ) => {
      clearAutoAdvanceTimer();
      const cfg = autoAdvanceConfigRef.current;
      if (!cfg.isOpen || !cfg.supported || segs.length === 0) {
        return;
      }
      if (!force && !cfg.enabled) {
        stopNarration();
        return;
      }

      const canAutoAdvance =
        !targetShowIntro &&
        cfg.autoAdvance &&
        targetStepIdx < cfg.totalSteps - 1;

      speakNarrationSegments(segs, {
        force,
        onComplete: canAutoAdvance
          ? () => {
              clearAutoAdvanceTimer();
              autoAdvanceTimerRef.current = window.setTimeout(() => {
                setStepIndex((i) =>
                  Math.min(autoAdvanceConfigRef.current.totalSteps - 1, i + 1),
                );
              }, 650);
            }
          : undefined,
      });
    },
    [clearAutoAdvanceTimer],
  );

  const speakCurrentView = useCallback(
    (force = false) => {
      const cfg = autoAdvanceConfigRef.current;
      speakViewDirect(activeSegmentsRef.current, cfg.showIntro, cfg.stepIndex, force);
    },
    [speakViewDirect],
  );

  // Open / close lifecycle
  const hasIntroConfig = Boolean(intro);
  useEffect(() => {
    if (isOpen) {
      setShowIntro(Boolean(hasIntroConfig && activeTourSource === "auto"));
      setStepIndex(0);
      setDragOffset({ x: 0, y: 0 });
      setShowVoiceControls(false);
      lastStepKeyRef.current = null;
      gestureSpokenKeyRef.current = null;
      playSound("modal_open");
    } else {
      clearAutoAdvanceTimer();
      setShowIntro(false);
      setShowVoiceControls(false);
      gestureSpokenKeyRef.current = null;
    }
  }, [isOpen, hasIntroConfig, activeTourSource, clearAutoAdvanceTimer]);

  // Stop narration cleanly on unmount or when this tour closes
  useEffect(() => {
    if (!isOpen) return;
    return () => {
      clearAutoAdvanceTimer();
      stopNarration();
    };
  }, [isOpen, clearAutoAdvanceTimer]);

  // Automatically narrate in real time when the visible intro/step or voice settings change
  useEffect(() => {
    if (!isOpen) return;
    if (!narrationPrefs.enabled) {
      clearAutoAdvanceTimer();
      stopNarration();
      return;
    }
    const viewKey = `${tourId}:${showIntro ? "intro" : stepIndex}:${narrationPrefs.rate}:${narrationPrefs.voiceURI}`;
    if (gestureSpokenKeyRef.current === viewKey) {
      gestureSpokenKeyRef.current = null;
      return;
    }
    speakCurrentView(false);
    return () => {
      clearAutoAdvanceTimer();
    };
  }, [
    isOpen,
    showIntro,
    stepIndex,
    tourId,
    narrationPrefs.enabled,
    narrationPrefs.rate,
    narrationPrefs.voiceURI,
    speakCurrentView,
    clearAutoAdvanceTimer,
  ]);

  useEffect(() => {
    setDragOffset({ x: 0, y: 0 });
    setHoveredCalloutIdx(null);
    setPinnedCalloutIdx(null);
    if (!prefersReducedMotion) {
      setArrowsReady(false);
      const t = window.setTimeout(() => setArrowsReady(true), 240);
      return () => window.clearTimeout(t);
    } else {
      setArrowsReady(true);
    }
  }, [stepIndex, prefersReducedMotion]);

  const measureCalloutRows = useCallback(() => {
    const cardEl = cardRef.current;
    const callouts = currentStep?.callouts;
    if (!cardEl || !callouts || callouts.length === 0) {
      setRowOffsets([]);
      return;
    }
    const cardBox = cardEl.getBoundingClientRect();
    const nextOffsets = callouts.map((_, idx) => {
      const rowEl = calloutRowRefs.current[idx];
      if (!rowEl) return null;
      const r = rowEl.getBoundingClientRect();
      // Check if scrolled out of cardBodyRef viewport
      const bodyEl = cardBodyRef.current;
      if (bodyEl) {
        const bRect = bodyEl.getBoundingClientRect();
        if (r.bottom < bRect.top + 8 || r.top > bRect.bottom - 8) {
          return null;
        }
      }
      return {
        top: r.top - cardBox.top,
        height: r.height,
      };
    });
    setRowOffsets(nextOffsets);
  }, [currentStep]);

  useEffect(() => {
    if (!isOpen) return;
    const node = cardRef.current;
    if (!node) return;

    const updateSize = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCardSize((prev) =>
          Math.abs(prev.w - rect.width) > 1 || Math.abs(prev.h - rect.height) > 1
            ? { w: Math.round(rect.width), h: Math.round(rect.height) }
            : prev,
        );
      }
      measureCalloutRows();
    };

    updateSize();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(updateSize);
      ro.observe(node);
      return () => ro.disconnect();
    }
  }, [isOpen, stepIndex, showVoiceControls, measureCalloutRows]);

  const measureTarget = useCallback(
    (shouldScroll = false) => {
      if (!isOpen || !currentStep) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewport({ w: vw, h: vh });

      const hasCallouts = Boolean(currentStep.callouts && currentStep.callouts.length > 0);
      const foundPrimary =
        currentStep.targetSelector && currentStep.placement !== "center"
          ? findVisibleElement(currentStep.targetSelector)
          : null;

      let scrollAnchorEl: HTMLElement | null = foundPrimary;
      if (!scrollAnchorEl && hasCallouts && currentStep.placement !== "center") {
        for (const c of currentStep.callouts!) {
          const el = findVisibleElement(c.targetSelector);
          if (el) {
            scrollAnchorEl = el;
            break;
          }
        }
      }

      if (shouldScroll && scrollAnchorEl) {
        const initialRect = scrollAnchorEl.getBoundingClientRect();
        const topSafe = 68;
        const bottomSafe = vw < 640 ? vh - 230 : vh - 88;
        const leftSafe = 16;
        const rightSafe = vw - 28;

        const isVerticallyVisible =
          initialRect.top >= topSafe && initialRect.bottom <= bottomSafe;
        const isHorizontallyVisible =
          initialRect.left >= leftSafe && initialRect.right <= rightSafe;

        if (!isVerticallyVisible || !isHorizontallyVisible) {
          scrollAnchorEl.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: isVerticallyVisible ? "nearest" : "center",
            inline: isHorizontallyVisible ? "nearest" : "center",
          });
        }
      }

      setTargetRect(foundPrimary ? rectFromElement(foundPrimary, vw, vh, PADDING) : null);

      if (hasCallouts) {
        const nextCalloutRects = currentStep.callouts!.map((c) => {
          const el = findVisibleElement(c.targetSelector);
          return el ? rectFromElement(el, vw, vh, 4) : null;
        });
        setCalloutRects(nextCalloutRects);
      } else {
        setCalloutRects([]);
      }

      measureCalloutRows();
    },
    [isOpen, currentStep, prefersReducedMotion, measureCalloutRows],
  );

  useEffect(() => {
    if (!isOpen || showIntro || !currentStep) return;

    const stepKey = `${tourId}:${stepIndex}:${currentStep.id}`;
    if (lastStepKeyRef.current !== stepKey) {
      lastStepKeyRef.current = stepKey;
      currentStep.onEnter?.();
    }

    const t1 = window.setTimeout(() => measureTarget(true), 60);
    const t2 = window.setTimeout(() => measureTarget(false), 280);
    const t3 = window.setTimeout(() => measureTarget(false), 540);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [isOpen, showIntro, tourId, stepIndex, currentStep, measureTarget]);

  useEffect(() => {
    if (!isOpen || showIntro) return;

    const scheduleMeasure = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        measureTarget(false);
      });
    };

    window.addEventListener("resize", scheduleMeasure);
    window.addEventListener("scroll", scheduleMeasure, true);

    return () => {
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scroll", scheduleMeasure, true);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isOpen, showIntro, measureTarget]);

  const handleClose = useCallback(() => {
    clearAutoAdvanceTimer();
    stopNarration();
    playSound("modal_close");
    completeTour(tourId);
    onFinish?.();
  }, [clearAutoAdvanceTimer, completeTour, tourId, onFinish]);

  const navigateStepImmediate = useCallback(
    (nextStepIdx: number, nextShowIntro = false) => {
      clearAutoAdvanceTimer();
      primeNarrationOnGesture();
      if (narrationPrefs.enabled && narrationState.supported) {
        const segs = buildSegmentsForView(nextShowIntro, nextStepIdx);
        gestureSpokenKeyRef.current = `${tourId}:${nextShowIntro ? "intro" : nextStepIdx}:${narrationPrefs.rate}:${narrationPrefs.voiceURI}`;
        speakViewDirect(segs, nextShowIntro, nextStepIdx, true);
      } else {
        stopNarration();
      }
      if (nextShowIntro !== showIntro) {
        setShowIntro(nextShowIntro);
      }
      setStepIndex(nextStepIdx);
    },
    [
      clearAutoAdvanceTimer,
      narrationPrefs.enabled,
      narrationPrefs.rate,
      narrationPrefs.voiceURI,
      narrationState.supported,
      buildSegmentsForView,
      speakViewDirect,
      tourId,
      showIntro,
    ],
  );

  const handleNext = useCallback(() => {
    clearAutoAdvanceTimer();
    if (stepIndex >= steps.length - 1) {
      playSound("success");
      handleClose();
    } else {
      playSound("tick");
      navigateStepImmediate(stepIndex + 1, false);
    }
  }, [clearAutoAdvanceTimer, stepIndex, steps.length, handleClose, navigateStepImmediate]);

  const handlePrev = useCallback(() => {
    if (stepIndex <= 0) return;
    playSound("tick");
    navigateStepImmediate(Math.max(0, stepIndex - 1), false);
  }, [stepIndex, navigateStepImmediate]);

  const handleTogglePlayPause = useCallback(() => {
    if (!narrationState.supported) return;
    primeNarrationOnGesture();
    playSound("click");
    if (!narrationPrefs.enabled) {
      updateNarrationPrefs({ enabled: true });
      speakCurrentView(true);
      return;
    }
    if (narrationState.status === "speaking") {
      clearAutoAdvanceTimer();
      pauseNarration();
    } else if (narrationState.status === "paused") {
      resumeNarration();
    } else {
      speakCurrentView(true);
    }
  }, [
    narrationState.supported,
    narrationState.status,
    narrationPrefs.enabled,
    updateNarrationPrefs,
    speakCurrentView,
    clearAutoAdvanceTimer,
  ]);

  const handleToggleMute = useCallback(() => {
    if (!narrationState.supported) return;
    primeNarrationOnGesture();
    playSound("click");
    if (narrationPrefs.enabled) {
      clearAutoAdvanceTimer();
      updateNarrationPrefs({ enabled: false });
    } else {
      updateNarrationPrefs({ enabled: true });
      speakCurrentView(true);
    }
  }, [
    narrationState.supported,
    narrationPrefs.enabled,
    clearAutoAdvanceTimer,
    updateNarrationPrefs,
    speakCurrentView,
  ]);

  const handleReplayStep = useCallback(() => {
    if (!narrationState.supported) return;
    primeNarrationOnGesture();
    playSound("click");
    if (!narrationPrefs.enabled) {
      updateNarrationPrefs({ enabled: true });
    }
    speakCurrentView(true);
  }, [narrationState.supported, narrationPrefs.enabled, updateNarrationPrefs, speakCurrentView]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (
        targetTag === "INPUT" ||
        targetTag === "TEXTAREA" ||
        targetTag === "SELECT"
      ) {
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        handleToggleMute();
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        handleReplayStep();
      } else if (e.key === " " && targetTag !== "BUTTON") {
        e.preventDefault();
        handleTogglePlayPause();
      } else if (showIntro) {
        if (e.key === "Enter") {
          e.preventDefault();
          playSound("click");
          navigateStepImmediate(0, false);
        }
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isOpen,
    showIntro,
    handleClose,
    handleNext,
    handlePrev,
    handleToggleMute,
    handleReplayStep,
    handleTogglePlayPause,
  ]);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewport.w < 640) return;
    if ((e.target as HTMLElement).closest("button, select, input")) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      originX: dragOffset.x,
      originY: dragOffset.y,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setDragOffset({
      x: dragStartRef.current.originX + dx,
      y: dragStartRef.current.originY + dy,
    });
  };

  const handleDragEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  if (!isOpen || !currentStep || typeof document === "undefined") {
    return null;
  }

  const isSpeaking = narrationState.status === "speaking";
  const isPaused = narrationState.status === "paused";
  const isBlocked = narrationState.status === "blocked";
  const activeSegId = isSpeaking || isPaused ? narrationState.activeSegmentId : null;

  const renderVoiceSettingsDrawer = (compact = false) => {
    if (!narrationState.supported || !showVoiceControls) return null;
    return (
      <div
        className={`border-b border-[var(--border-color)]/70 ${
          compact ? "px-4 py-2.5 space-y-2.5" : "px-6 py-3 space-y-2.5"
        }`}
        style={{ backgroundColor: "var(--bg-secondary)" }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
            Voice Narration
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMute}
              className={`min-h-[26px] px-2 py-0.5 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                narrationPrefs.enabled
                  ? "border-[var(--theme-accent)]/60 text-[var(--theme-accent)] bg-[var(--bg-primary)]"
                  : "border-[var(--border-color)] text-[var(--text-muted)] bg-[var(--bg-primary)]"
              }`}
            >
              {narrationPrefs.enabled ? "On" : "Muted"}
            </button>
            {!showIntro && (
              <button
                type="button"
                onClick={() =>
                  updateNarrationPrefs({ autoAdvance: !narrationPrefs.autoAdvance })
                }
                title="Automatically advance to the next step after narration finishes"
                className={`min-h-[26px] px-2 py-0.5 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  narrationPrefs.autoAdvance
                    ? "border-[var(--theme-accent)]/60 text-[var(--theme-accent)] bg-[var(--bg-primary)]"
                    : "border-[var(--border-color)] text-[var(--text-muted)] bg-[var(--bg-primary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Auto-next: {narrationPrefs.autoAdvance ? "On" : "Off"}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-[var(--text-muted)] shrink-0">Speed</span>
          <div className="flex items-center gap-1">
            {SPEED_OPTIONS.map((rate) => {
              const active = narrationPrefs.rate === rate;
              return (
                <button
                  key={rate}
                  type="button"
                  onClick={() => updateNarrationPrefs({ rate })}
                  className={`min-h-[24px] px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold tabular-nums border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "text-white border-transparent"
                      : "border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                  style={
                    active ? { backgroundColor: "var(--theme-accent)" } : undefined
                  }
                >
                  {rate === 1 ? "1.0×" : `${rate}×`}
                </button>
              );
            })}
          </div>
        </div>

        {narrationVoices.length > 0 && (
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`tour-voice-${tourId}`}
              className="text-[11px] text-[var(--text-muted)] shrink-0"
            >
              Voice
            </label>
            <select
              id={`tour-voice-${tourId}`}
              value={narrationPrefs.voiceURI}
              onChange={(e) => updateNarrationPrefs({ voiceURI: e.target.value })}
              className="flex-1 max-w-[230px] min-h-[28px] px-2 py-1 rounded-md border border-[var(--border-color)] bg-[var(--bg-primary)] text-[11px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--theme-accent)] truncate cursor-pointer"
            >
              <option value="">Auto (Best English Voice)</option>
              {narrationVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    );
  };

  // Editorial Overview Dialog (shown on first visit before launching step-by-step walkthrough)
  if (showIntro && intro) {
    return createPortal(
      <div
        className="fixed inset-0 z-[10000] flex items-center justify-center p-4 sm:p-6"
        style={{
          backgroundColor: "rgba(15, 23, 42, 0.42)",
          backdropFilter: "blur(3px)",
        }}
        role="dialog"
        aria-modal="true"
        aria-label={intro.title}
        onClick={handleClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[520px] rounded-xl border border-[var(--border-color)] flex flex-col overflow-hidden"
          style={{
            backgroundColor: "var(--bg-primary)",
            boxShadow:
              "0 24px 56px -12px rgba(15, 23, 42, 0.34), 0 4px 16px -4px rgba(15, 23, 42, 0.14)",
          }}
        >
          {/* Accent top hairline */}
          <div
            className="h-[2px] w-full shrink-0"
            style={{ backgroundColor: "var(--theme-accent)" }}
          />

          {/* Header */}
          <div className="px-6 pt-5 pb-4 flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="text-xs font-semibold text-[var(--theme-accent)] truncate">
                {intro.eyebrow}
              </div>
              <h2
                className="text-xl sm:text-[22px] font-display font-bold tracking-tight text-[var(--text-primary)] leading-tight"
                style={{ textWrap: "balance" }}
              >
                {intro.title}
              </h2>
            </div>

            <div className="flex items-center gap-1 shrink-0 -mr-1 -mt-0.5">
              {narrationState.supported && (
                <>
                  <button
                    type="button"
                    onClick={handleTogglePlayPause}
                    aria-label={
                      !narrationPrefs.enabled
                        ? "Enable and play narration"
                        : isSpeaking
                          ? "Pause narration"
                          : isPaused
                            ? "Resume narration"
                            : "Play narration"
                    }
                    title={
                      !narrationPrefs.enabled
                        ? "Enable voice narration (M)"
                        : isSpeaking
                          ? "Pause narration (Space)"
                          : isPaused
                            ? "Resume narration (Space)"
                            : "Listen to overview (Space)"
                    }
                    className={`h-8 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                      isSpeaking
                        ? "border-[var(--theme-accent)]/60 text-[var(--theme-accent)] bg-[var(--bg-secondary)]"
                        : "border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                    }`}
                  >
                    {!narrationPrefs.enabled ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 shrink-0" />
                        <span>Muted</span>
                      </>
                    ) : isSpeaking ? (
                      <>
                        <SpeakingEqualizer />
                        <span>Pause</span>
                      </>
                    ) : isPaused ? (
                      <>
                        <Play className="w-3.5 h-3.5 shrink-0" />
                        <span>Resume</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Listen</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowVoiceControls((v) => !v)}
                    aria-label="Narration voice settings"
                    title="Voice & speed settings"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      showVoiceControls
                        ? "text-[var(--theme-accent)] bg-[var(--bg-secondary)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close introduction"
                className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {renderVoiceSettingsDrawer(false)}

          {/* Body */}
          <div className="px-6 pb-5 pt-1 space-y-4">
            {isBlocked && narrationPrefs.enabled && narrationState.supported && (
              <button
                type="button"
                onClick={() => speakCurrentView(true)}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--theme-accent)]/60 text-xs font-semibold text-[var(--text-primary)] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Volume2
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: "var(--theme-accent)" }}
                />
                <span>Click to start voice narration</span>
              </button>
            )}

            <p
              className={`text-[13.5px] leading-[1.6] transition-colors duration-200 ${
                activeSegId === "intro-subtitle"
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              {intro.subtitle}
            </p>

            {intro.highlights && intro.highlights.length > 0 && (
              <div className="pt-4 border-t border-[var(--border-color)]/65 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3.5">
                {intro.highlights.map((item, idx) => {
                  const isSpoken = activeSegId === `intro-highlight-${idx}`;
                  return (
                    <div
                      key={idx}
                      className={`space-y-0.5 rounded-lg transition-colors duration-200 ${
                        isSpoken ? "bg-[var(--bg-secondary)] px-2 py-1.5 -mx-2 -my-1.5" : ""
                      }`}
                    >
                      <div className="flex items-baseline gap-2">
                        <span
                          className="text-[11px] font-mono font-semibold tabular-nums shrink-0"
                          style={{ color: "var(--theme-accent)" }}
                        >
                          {String(idx + 1).padStart(2, "0")}.
                        </span>
                        <span className="text-xs font-semibold text-[var(--text-primary)] leading-snug">
                          {item.label.replace(/^\d+\.\s*/, "")}
                        </span>
                      </div>
                      <p
                        className={`text-[11.5px] leading-relaxed pl-6 transition-colors duration-200 ${
                          isSpoken
                            ? "text-[var(--text-primary)]"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {item.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            className="px-6 py-3.5 border-t border-[var(--border-color)]/65 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5"
            style={{ backgroundColor: "var(--bg-secondary)" }}
          >
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[36px] px-2 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap cursor-pointer text-left sm:text-center"
            >
              {intro.skipLabel || "Skip for now"}
            </button>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                navigateStepImmediate(0, false);
              }}
              className="min-h-[38px] px-4 py-2 rounded-lg text-xs font-semibold text-white flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer hover:brightness-110 transition-all"
              style={{ backgroundColor: "var(--theme-accent)" }}
            >
              <span>{intro.startLabel || "Start Tour"}</span>
              <span className="opacity-75 font-mono text-[11px] tabular-nums">
                ({steps.length})
              </span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </div>,
      document.body,
    );
  }

  const isMobile = viewport.w < 640;
  const hasCallouts = Boolean(currentStep.callouts && currentStep.callouts.length > 0);
  const cardWidth = isMobile ? viewport.w - 20 : hasCallouts ? 396 : 372;
  const measuredHeight = Math.max(160, Math.min(cardSize.h, viewport.h - 36));

  // Build union avoidance box across targetRect and visible calloutRects
  const validCalloutBoxes = calloutRects.filter((r): r is RectBox => Boolean(r));
  const placementAnchorRect: RectBox | null = (() => {
    if (targetRect) return targetRect;
    if (validCalloutBoxes.length === 0) return null;
    const minLeft = Math.min(...validCalloutBoxes.map((r) => r.left));
    const minTop = Math.min(...validCalloutBoxes.map((r) => r.top));
    const maxRight = Math.max(...validCalloutBoxes.map((r) => r.left + r.width));
    const maxBottom = Math.max(...validCalloutBoxes.map((r) => r.top + r.height));
    return {
      left: minLeft,
      top: minTop,
      width: maxRight - minLeft,
      height: maxBottom - minTop,
    };
  })();

  let resolvedSide: ResolvedSide = "center";
  let baseX = Math.round((viewport.w - cardWidth) / 2);
  let baseY = Math.round((viewport.h - measuredHeight) / 2);

  if (isMobile) {
    resolvedSide = "bottom";
    baseX = 10;
    baseY = Math.max(12, viewport.h - measuredHeight - 12);
  } else if (placementAnchorRect) {
    const spaceBelow = viewport.h - (placementAnchorRect.top + placementAnchorRect.height);
    const spaceAbove = placementAnchorRect.top;
    const spaceRight = viewport.w - (placementAnchorRect.left + placementAnchorRect.width);
    const spaceLeft = placementAnchorRect.left;

    const preferred = currentStep.placement || "bottom";

    const order: Array<"top" | "bottom" | "left" | "right"> =
      preferred === "center"
        ? ["bottom", "right", "top", "left"]
        : [
            preferred,
            ...(["bottom", "right", "top", "left"] as const).filter(
              (p) => p !== preferred,
            ),
          ];

    let placed = false;
    for (const place of order) {
      if (
        place === "bottom" &&
        spaceBelow >= measuredHeight + GAP + VIEWPORT_MARGIN
      ) {
        baseY = placementAnchorRect.top + placementAnchorRect.height + GAP;
        baseX = clamp(
          placementAnchorRect.left + placementAnchorRect.width / 2 - cardWidth / 2,
          VIEWPORT_MARGIN,
          viewport.w - cardWidth - VIEWPORT_MARGIN,
        );
        resolvedSide = "bottom";
        placed = true;
        break;
      }
      if (
        place === "top" &&
        spaceAbove >= measuredHeight + GAP + VIEWPORT_MARGIN
      ) {
        baseY = placementAnchorRect.top - measuredHeight - GAP;
        baseX = clamp(
          placementAnchorRect.left + placementAnchorRect.width / 2 - cardWidth / 2,
          VIEWPORT_MARGIN,
          viewport.w - cardWidth - VIEWPORT_MARGIN,
        );
        resolvedSide = "top";
        placed = true;
        break;
      }
      if (
        place === "right" &&
        spaceRight >= cardWidth + GAP + VIEWPORT_MARGIN
      ) {
        baseX = placementAnchorRect.left + placementAnchorRect.width + GAP;
        baseY = clamp(
          placementAnchorRect.top + placementAnchorRect.height / 2 - measuredHeight / 2,
          VIEWPORT_MARGIN + 32,
          viewport.h - measuredHeight - VIEWPORT_MARGIN,
        );
        resolvedSide = "right";
        placed = true;
        break;
      }
      if (place === "left" && spaceLeft >= cardWidth + GAP + VIEWPORT_MARGIN) {
        baseX = placementAnchorRect.left - cardWidth - GAP;
        baseY = clamp(
          placementAnchorRect.top + placementAnchorRect.height / 2 - measuredHeight / 2,
          VIEWPORT_MARGIN + 32,
          viewport.h - measuredHeight - VIEWPORT_MARGIN,
        );
        resolvedSide = "left";
        placed = true;
        break;
      }
    }

    if (!placed) {
      // Score candidate fallback slots to minimize overlap with the highlighted UI
      const avoidBoxes = [
        ...(targetRect ? [targetRect] : []),
        ...validCalloutBoxes,
      ];
      const candidates: Array<{ x: number; y: number; side: ResolvedSide }> = [
        {
          x: clamp(
            placementAnchorRect.left + placementAnchorRect.width / 2 - cardWidth / 2,
            VIEWPORT_MARGIN,
            viewport.w - cardWidth - VIEWPORT_MARGIN,
          ),
          y: clamp(
            placementAnchorRect.top + placementAnchorRect.height + GAP,
            16,
            viewport.h - measuredHeight - 16,
          ),
          side: "bottom",
        },
        {
          x: clamp(
            placementAnchorRect.left + placementAnchorRect.width / 2 - cardWidth / 2,
            VIEWPORT_MARGIN,
            viewport.w - cardWidth - VIEWPORT_MARGIN,
          ),
          y: clamp(
            placementAnchorRect.top - measuredHeight - GAP,
            16,
            viewport.h - measuredHeight - 16,
          ),
          side: "top",
        },
        {
          x: VIEWPORT_MARGIN,
          y: viewport.h - measuredHeight - VIEWPORT_MARGIN,
          side: "center",
        },
        {
          x: viewport.w - cardWidth - VIEWPORT_MARGIN,
          y: viewport.h - measuredHeight - VIEWPORT_MARGIN,
          side: "center",
        },
        {
          x: VIEWPORT_MARGIN,
          y: VIEWPORT_MARGIN + 44,
          side: "center",
        },
        {
          x: viewport.w - cardWidth - VIEWPORT_MARGIN,
          y: VIEWPORT_MARGIN + 44,
          side: "center",
        },
      ];

      let best = candidates[0];
      let bestOverlap = Infinity;
      for (const cand of candidates) {
        const candBox: RectBox = {
          left: cand.x,
          top: cand.y,
          width: cardWidth,
          height: measuredHeight,
        };
        const totalOverlap = avoidBoxes.reduce(
          (sum, b) => sum + getOverlapArea(candBox, b),
          0,
        );
        if (totalOverlap < bestOverlap) {
          bestOverlap = totalOverlap;
          best = cand;
        }
      }
      baseX = best.x;
      baseY = best.y;
      resolvedSide = bestOverlap === 0 ? best.side : "center";
    }
  }

  const finalX = isMobile
    ? 10
    : clamp(baseX + dragOffset.x, 16, viewport.w - cardWidth - VIEWPORT_MARGIN);
  const finalY = isMobile
    ? Math.max(12, viewport.h - measuredHeight - 12)
    : clamp(baseY + dragOffset.y, 12, viewport.h - measuredHeight - 14);

  const hasDragged = Math.abs(dragOffset.x) > 4 || Math.abs(dragOffset.y) > 4;
  const showBeak =
    !isMobile &&
    !hasDragged &&
    !hasCallouts &&
    Boolean(targetRect) &&
    resolvedSide !== "center";

  // Crisp architectural SVG caret aligned with 1px structural border (for single-target steps without callout arrows)
  let beakNode: React.ReactNode = null;
  if (showBeak && targetRect) {
    const targetMidX = targetRect.left + targetRect.width / 2;
    const targetMidY = targetRect.top + targetRect.height / 2;

    if (resolvedSide === "bottom") {
      const offsetX = clamp(targetMidX - finalX - 9, 20, cardWidth - 38);
      beakNode = (
        <svg
          aria-hidden="true"
          width="18"
          height="10"
          viewBox="0 0 18 10"
          className="absolute pointer-events-none z-20"
          style={{ top: -9, left: offsetX }}
        >
          <path d="M 1 10 L 9 1.5 L 17 10 Z" fill="var(--bg-primary)" />
          <path
            d="M 1 9.5 L 9 1 L 17 9.5"
            fill="none"
            stroke="var(--border-color)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      );
    } else if (resolvedSide === "top") {
      const offsetX = clamp(targetMidX - finalX - 9, 20, cardWidth - 38);
      beakNode = (
        <svg
          aria-hidden="true"
          width="18"
          height="10"
          viewBox="0 0 18 10"
          className="absolute pointer-events-none z-20"
          style={{ bottom: -9, left: offsetX }}
        >
          <path d="M 1 0 L 9 8.5 L 17 0 Z" fill="var(--bg-secondary)" />
          <path
            d="M 1 0.5 L 9 9 L 17 0.5"
            fill="none"
            stroke="var(--border-color)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      );
    } else if (resolvedSide === "right") {
      const offsetY = clamp(targetMidY - finalY - 9, 20, measuredHeight - 38);
      beakNode = (
        <svg
          aria-hidden="true"
          width="10"
          height="18"
          viewBox="0 0 10 18"
          className="absolute pointer-events-none z-20"
          style={{ left: -9, top: offsetY }}
        >
          <path d="M 10 1 L 1.5 9 L 10 17 Z" fill="var(--bg-primary)" />
          <path
            d="M 9.5 1 L 1 9 L 9.5 17"
            fill="none"
            stroke="var(--border-color)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      );
    } else if (resolvedSide === "left") {
      const offsetY = clamp(targetMidY - finalY - 9, 20, measuredHeight - 38);
      beakNode = (
        <svg
          aria-hidden="true"
          width="10"
          height="18"
          viewBox="0 0 10 18"
          className="absolute pointer-events-none z-20"
          style={{ right: -9, top: offsetY }}
        >
          <path d="M 0 1 L 8.5 9 L 0 17 Z" fill="var(--bg-primary)" />
          <path
            d="M 0.5 1 L 9 9 L 0.5 17"
            fill="none"
            stroke="var(--border-color)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
  }

  // Determine which specific callout (if any) is currently emphasized by narration, hover, or click
  const narratedCalloutIdx =
    activeSegId && activeSegId.startsWith("step-callout-")
      ? parseInt(activeSegId.replace("step-callout-", ""), 10)
      : null;
  const activeCalloutIdx =
    hoveredCalloutIdx !== null
      ? hoveredCalloutIdx
      : pinnedCalloutIdx !== null
        ? pinnedCalloutIdx
        : Number.isFinite(narratedCalloutIdx)
          ? narratedCalloutIdx
          : null;

  // Compute SVG spotlight cutouts (primary targetRect + every visible callout target)
  const spotlightHoles: Array<RectBox & { radius: number }> = [];
  if (targetRect) {
    spotlightHoles.push({ ...targetRect, radius: 12 });
  }
  validCalloutBoxes.forEach((box) => {
    spotlightHoles.push({ ...box, radius: 8 });
  });

  // Compute directional SVG curved connector arrows from each callout row inside the popover to its exact button/panel
  const connectorArrows: Array<{
    idx: number;
    pathD: string;
    sx: number;
    sy: number;
    focused: boolean;
    dimmed: boolean;
  }> = [];

  if (hasCallouts && arrowsReady && !isDragging) {
    const cardBox: RectBox = {
      left: finalX,
      top: finalY,
      width: cardWidth,
      height: measuredHeight,
    };

    currentStep.callouts!.forEach((_, idx) => {
      const tBox = calloutRects[idx];
      if (!tBox) return;

      const tMidX = tBox.left + tBox.width / 2;
      const tMidY = tBox.top + tBox.height / 2;
      const rOff = rowOffsets[idx];
      const rowMidY = rOff
        ? clamp(finalY + rOff.top + rOff.height / 2, finalY + 24, finalY + measuredHeight - 24)
        : finalY + measuredHeight / 2;

      // Skip if card heavily overlaps target box
      if (getOverlapArea(cardBox, tBox) > tBox.width * tBox.height * 0.4) {
        return;
      }

      // Choose anchor point (sx, sy) on cardBox perimeter aligned with the row whenever target sits left/right
      let sx = finalX + cardWidth / 2;
      let sy = rowMidY;
      let startTangent: "left" | "right" | "top" | "bottom" = "top";

      const isTargetRight = tBox.left >= finalX + cardWidth - 18;
      const isTargetLeft = tBox.left + tBox.width <= finalX + 18;
      const isTargetAbove = tBox.top + tBox.height <= finalY + 12;
      const isTargetBelow = tBox.top >= finalY + measuredHeight - 12;

      if (isTargetRight) {
        sx = finalX + cardWidth;
        sy = rowMidY;
        startTangent = "right";
      } else if (isTargetLeft) {
        sx = finalX;
        sy = rowMidY;
        startTangent = "left";
      } else if (isTargetAbove) {
        // If target lies horizontally outside the middle band of the card, still exit from the side aligned with its row!
        if (tMidX > finalX + cardWidth * 0.72) {
          sx = finalX + cardWidth;
          sy = rowMidY;
          startTangent = "right";
        } else if (tMidX < finalX + cardWidth * 0.28) {
          sx = finalX;
          sy = rowMidY;
          startTangent = "left";
        } else {
          sx = clamp(tMidX, finalX + 28, finalX + cardWidth - 28);
          sy = finalY;
          startTangent = "top";
        }
      } else if (isTargetBelow) {
        if (tMidX > finalX + cardWidth * 0.72) {
          sx = finalX + cardWidth;
          sy = rowMidY;
          startTangent = "right";
        } else if (tMidX < finalX + cardWidth * 0.28) {
          sx = finalX;
          sy = rowMidY;
          startTangent = "left";
        } else {
          sx = clamp(tMidX, finalX + 28, finalX + cardWidth - 28);
          sy = finalY + measuredHeight;
          startTangent = "bottom";
        }
      } else {
        sx = tMidX >= finalX + cardWidth / 2 ? finalX + cardWidth : finalX;
        sy = rowMidY;
        startTangent = tMidX >= finalX + cardWidth / 2 ? "right" : "left";
      }

      // Choose clean endpoint (ex, ey) just outside the target box's nearest edge
      const dx = sx - tMidX;
      const dy = sy - tMidY;
      const normX = Math.abs(dx) / Math.max(12, tBox.width / 2);
      const normY = Math.abs(dy) / Math.max(12, tBox.height / 2);

      let ex = tMidX;
      let ey = tMidY;
      let endTangent: "left" | "right" | "top" | "bottom" = "bottom";

      if (normY >= normX) {
        if (dy >= 0) {
          ex = tMidX;
          ey = tBox.top + tBox.height + 5;
          endTangent = "bottom";
        } else {
          ex = tMidX;
          ey = tBox.top - 5;
          endTangent = "top";
        }
      } else {
        if (dx >= 0) {
          ex = tBox.left + tBox.width + 5;
          ey = tMidY;
          endTangent = "right";
        } else {
          ex = tBox.left - 5;
          ey = tMidY;
          endTangent = "left";
        }
      }

      const dist = Math.hypot(ex - sx, ey - sy);
      if (dist < 14) return;

      const cDist = clamp(dist * 0.36, 22, 92);
      const cx1 =
        startTangent === "right"
          ? sx + cDist
          : startTangent === "left"
            ? sx - cDist
            : sx;
      const cy1 =
        startTangent === "bottom"
          ? sy + cDist
          : startTangent === "top"
            ? sy - cDist
            : sy;

      const cx2 =
        endTangent === "right"
          ? ex + cDist
          : endTangent === "left"
            ? ex - cDist
            : ex;
      const cy2 =
        endTangent === "bottom"
          ? ey + cDist
          : endTangent === "top"
            ? ey - cDist
            : ey;

      const focused = activeCalloutIdx === idx;
      const dimmed = activeCalloutIdx !== null && activeCalloutIdx !== idx;

      connectorArrows.push({
        idx,
        pathD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`,
        sx,
        sy,
        focused,
        dimmed,
      });
    });
  }

  const isLastStep = stepIndex === steps.length - 1;
  const progressPct = Math.round(((stepIndex + 1) / steps.length) * 100);
  const glideTransition =
    prefersReducedMotion || isDragging
      ? "none"
      : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)";
  const spotlightTransition = prefersReducedMotion
    ? "none"
    : "top 320ms cubic-bezier(0.22, 1, 0.36, 1), left 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1), height 320ms cubic-bezier(0.22, 1, 0.36, 1)";

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] pointer-events-none"
      role="dialog"
      aria-modal="false"
      aria-label={`${tourTitle} — ${currentStep.title}`}
    >
      {/* Dimmed Backdrop with Multi-Cutout SVG Mask */}
      {spotlightHoles.length > 0 && (
        <svg
          aria-hidden="true"
          className="fixed inset-0 w-full h-full pointer-events-none z-[9999]"
          width={viewport.w}
          height={viewport.h}
        >
          <defs>
            <mask id={`tour-mask-${maskUid}`}>
              <rect x="0" y="0" width={viewport.w} height={viewport.h} fill="white" />
              {spotlightHoles.map((hole, i) => (
                <rect
                  key={i}
                  x={hole.left}
                  y={hole.top}
                  width={hole.width}
                  height={hole.height}
                  rx={hole.radius}
                  ry={hole.radius}
                  fill="black"
                />
              ))}
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width={viewport.w}
            height={viewport.h}
            fill="rgba(15, 23, 42, 0.34)"
            mask={`url(#tour-mask-${maskUid})`}
          />
        </svg>
      )}

      {/* Primary Container Spotlight Frame */}
      {targetRect && (
        <div
          aria-hidden="true"
          className="fixed pointer-events-none rounded-xl z-[10000]"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
            transition: spotlightTransition,
            border: hasCallouts
              ? "1px dashed color-mix(in srgb, var(--theme-accent) 45%, transparent)"
              : "1.5px solid color-mix(in srgb, var(--theme-accent) 85%, transparent)",
            boxShadow: hasCallouts
              ? "0 6px 24px rgba(15, 23, 42, 0.1)"
              : "0 8px 28px rgba(15, 23, 42, 0.16)",
          }}
        />
      )}

      {/* Pinpointed Callout Target Rings & Numbered Badges */}
      {hasCallouts &&
        currentStep.callouts!.map((callout, idx) => {
          const box = calloutRects[idx];
          if (!box) return null;
          const isFocused = activeCalloutIdx === idx;
          const isDimmed = activeCalloutIdx !== null && activeCalloutIdx !== idx;
          const pinTop =
            box.top >= 20 ? box.top - 10 : Math.min(viewport.h - 22, box.top + box.height - 9);
          const pinLeft = clamp(box.left - 4, 6, viewport.w - 26);

          return (
            <React.Fragment key={callout.id}>
              <div
                aria-hidden="true"
                className="fixed pointer-events-none rounded-lg z-[10001]"
                style={{
                  top: box.top,
                  left: box.left,
                  width: box.width,
                  height: box.height,
                  opacity: isDimmed ? 0.38 : 1,
                  transition: `${spotlightTransition}, opacity 180ms ease`,
                  border: isFocused
                    ? "2px solid var(--theme-accent)"
                    : "1.5px solid color-mix(in srgb, var(--theme-accent) 82%, transparent)",
                  boxShadow: isFocused
                    ? "0 0 0 3px color-mix(in srgb, var(--theme-accent) 26%, transparent), 0 6px 20px rgba(15, 23, 42, 0.18)"
                    : "0 2px 10px rgba(15, 23, 42, 0.12)",
                }}
              />
              <div
                aria-hidden="true"
                className="fixed pointer-events-none z-[10003] min-w-[19px] h-[19px] px-1 rounded-[5px] text-[10px] font-mono font-bold tabular-nums flex items-center justify-center shadow-sm"
                style={{
                  top: pinTop,
                  left: pinLeft,
                  opacity: isDimmed ? 0.45 : 1,
                  backgroundColor: isFocused ? "var(--theme-accent)" : "var(--bg-primary)",
                  color: isFocused ? "#ffffff" : "var(--theme-accent)",
                  border: "1.5px solid var(--theme-accent)",
                  transition: "opacity 180ms ease, background-color 180ms ease, color 180ms ease",
                }}
              >
                {idx + 1}
              </div>
            </React.Fragment>
          );
        })}

      {/* SVG Curved Connector Arrows from Popover Callouts to Exact UI Controls */}
      {connectorArrows.length > 0 && (
        <svg
          aria-hidden="true"
          className="fixed inset-0 w-full h-full pointer-events-none z-[10002]"
          width={viewport.w}
          height={viewport.h}
        >
          <defs>
            <marker
              id={`tour-arrow-${maskUid}`}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill="var(--theme-accent)" />
            </marker>
            <marker
              id={`tour-arrow-focus-${maskUid}`}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="7.5"
              markerHeight="7.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 9.5 5 L 0 9 z" fill="var(--theme-accent)" />
            </marker>
          </defs>
          {connectorArrows.map((arrow) => (
            <g
              key={arrow.idx}
              style={{
                opacity: arrow.dimmed ? 0.2 : arrow.focused ? 1 : 0.78,
                transition: "opacity 180ms ease",
              }}
            >
              {/* Contrast halo for legibility on any theme */}
              <path
                d={arrow.pathD}
                fill="none"
                stroke="var(--bg-primary)"
                strokeWidth={arrow.focused ? 4.8 : 3.6}
                strokeLinecap="round"
                strokeOpacity={0.85}
              />
              <path
                d={arrow.pathD}
                fill="none"
                stroke="var(--theme-accent)"
                strokeWidth={arrow.focused ? 2.4 : 1.7}
                strokeLinecap="round"
                strokeDasharray={arrow.focused ? undefined : "4 3"}
                markerEnd={
                  arrow.focused
                    ? `url(#tour-arrow-focus-${maskUid})`
                    : `url(#tour-arrow-${maskUid})`
                }
              />
              <circle
                cx={arrow.sx}
                cy={arrow.sy}
                r={arrow.focused ? 3.5 : 2.6}
                fill="var(--theme-accent)"
                stroke="var(--bg-primary)"
                strokeWidth={1.2}
              />
            </g>
          ))}
        </svg>
      )}

      {/* Refined Studio Popover Window */}
      <div
        ref={cardRef}
        style={
          isMobile
            ? {
                position: "fixed",
                left: 10,
                right: 10,
                bottom: "max(10px, env(safe-area-inset-bottom))",
                maxHeight: "62dvh",
                backgroundColor: "var(--bg-primary)",
                borderColor: "var(--border-color)",
                boxShadow:
                  "0 20px 44px -12px rgba(15, 23, 42, 0.3), 0 4px 16px -4px rgba(15, 23, 42, 0.12)",
              }
            : {
                position: "fixed",
                top: 0,
                left: 0,
                width: cardWidth,
                maxHeight: Math.max(260, viewport.h - 32),
                transform: `translate3d(${Math.round(finalX)}px, ${Math.round(finalY)}px, 0)`,
                transition: glideTransition,
                willChange: "transform",
                backgroundColor: "var(--bg-primary)",
                borderColor: "var(--border-color)",
                boxShadow:
                  "0 20px 44px -12px rgba(15, 23, 42, 0.28), 0 4px 16px -4px rgba(15, 23, 42, 0.1)",
              }
        }
        className="z-[10004] pointer-events-auto border rounded-xl flex flex-col relative"
      >
        {beakNode}

        {/* Minimal Draggable Metadata Bar + Voice Controls */}
        <div
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className={`px-4 pt-3 pb-2.5 flex items-center justify-between gap-2 select-none rounded-t-xl ${
            isMobile ? "" : isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          title={isMobile ? undefined : "Drag window to reposition"}
        >
          <div className="flex items-center gap-1.5 min-w-0 text-[11.5px] font-medium text-[var(--text-muted)]">
            <span className="text-[var(--theme-accent)] font-semibold truncate">
              {currentStep.pageLabel}
            </span>
            <span aria-hidden="true" className="text-[var(--text-faint)] shrink-0">
              ·
            </span>
            <span className="tabular-nums shrink-0">
              {stepIndex + 1} / {steps.length}
            </span>
          </div>

          <div className="flex items-center gap-0.5 shrink-0 -mr-1">
            {narrationState.supported && (
              <>
                <button
                  type="button"
                  onClick={handleTogglePlayPause}
                  aria-label={
                    !narrationPrefs.enabled
                      ? "Enable and play narration"
                      : isSpeaking
                        ? "Pause narration"
                        : isPaused
                          ? "Resume narration"
                          : "Play step narration"
                  }
                  title={
                    !narrationPrefs.enabled
                      ? "Narration muted — click to listen (M)"
                      : isSpeaking
                        ? "Pause narration (Space)"
                        : isPaused
                          ? "Resume narration (Space)"
                          : "Listen to step (Space)"
                  }
                  className={`h-7 px-2 rounded-md flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    isSpeaking
                      ? "text-[var(--theme-accent)] bg-[var(--bg-secondary)]"
                      : isPaused
                        ? "text-[var(--text-primary)] bg-[var(--bg-secondary)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                  }`}
                >
                  {!narrationPrefs.enabled ? (
                    <VolumeX className="w-3.5 h-3.5 shrink-0" />
                  ) : isSpeaking ? (
                    <>
                      <SpeakingEqualizer />
                      <Pause className="w-3 h-3 shrink-0" />
                    </>
                  ) : isPaused ? (
                    <Play className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  )}
                </button>

                {narrationPrefs.enabled && (
                  <button
                    type="button"
                    onClick={handleReplayStep}
                    aria-label="Replay step narration"
                    title="Replay step narration (R)"
                    className="w-7 h-7 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowVoiceControls((v) => !v)}
                  aria-label="Narration voice settings"
                  title="Voice, speed & auto-advance"
                  className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                    showVoiceControls
                      ? "text-[var(--theme-accent)] bg-[var(--bg-secondary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close tutorial"
              className="w-7 h-7 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Sleek Hairline Progress Divider (+ live voice progress overlay when speaking) */}
        <div className="h-[2px] w-full bg-[var(--border-color)]/60 relative overflow-hidden shrink-0">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundColor: "var(--theme-accent)",
              opacity: isSpeaking ? 0.38 : 1,
            }}
          />
          {isSpeaking && (
            <div
              className="absolute inset-y-0 left-0 transition-[width] duration-100 ease-linear"
              style={{
                width: `${Math.round(narrationState.segmentProgress * 100)}%`,
                backgroundColor: "var(--theme-accent)",
              }}
            />
          )}
        </div>

        {renderVoiceSettingsDrawer(true)}

        {/* Clean Prose Body */}
        <div
          ref={cardBodyRef}
          onScroll={measureCalloutRows}
          className="px-4 py-3.5 overflow-y-auto custom-scrollbar space-y-3 min-h-0"
        >
          {isBlocked && narrationPrefs.enabled && narrationState.supported && (
            <button
              type="button"
              onClick={() => speakCurrentView(true)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--theme-accent)]/60 text-[11.5px] font-semibold text-[var(--text-primary)] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Volume2
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: "var(--theme-accent)" }}
              />
              <span>Click to start voice narration</span>
            </button>
          )}

          <div className="space-y-1.5">
            <h3
              className="text-[16px] font-display font-bold tracking-tight text-[var(--text-primary)] leading-snug"
              style={{ textWrap: "balance" }}
            >
              {currentStep.title}
            </h3>
            <p
              className={`text-[13px] leading-[1.55] transition-colors duration-200 ${
                activeSegId === "step-desc"
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              {currentStep.description}
            </p>
          </div>

          {/* Pinpointed Element Callouts (Matched by Numbered Pins & Arrows) */}
          {hasCallouts ? (
            <div className="pt-2.5 border-t border-[var(--border-color)]/55 space-y-1.5">
              {currentStep.callouts!.map((callout, idx) => {
                const isActive = activeCalloutIdx === idx;
                const hasTarget = Boolean(calloutRects[idx]);
                return (
                  <button
                    key={callout.id}
                    ref={(el) => {
                      calloutRowRefs.current[idx] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setHoveredCalloutIdx(idx)}
                    onMouseLeave={() =>
                      setHoveredCalloutIdx((prev) => (prev === idx ? null : prev))
                    }
                    onClick={() => {
                      setPinnedCalloutIdx((prev) => (prev === idx ? null : idx));
                      const el = findVisibleElement(callout.targetSelector);
                      if (el) {
                        el.scrollIntoView({
                          behavior: prefersReducedMotion ? "auto" : "smooth",
                          block: "center",
                          inline: "nearest",
                        });
                        window.setTimeout(() => measureTarget(false), 180);
                      }
                    }}
                    className={`w-full text-left flex items-start gap-2.5 px-2.5 py-1.5 -mx-1 rounded-lg border transition-colors cursor-pointer ${
                      isActive
                        ? "border-[var(--theme-accent)]/60 bg-[var(--bg-secondary)]"
                        : "border-transparent hover:border-[var(--border-color)] hover:bg-[var(--bg-secondary)]/65"
                    }`}
                  >
                    <span
                      className="mt-[1px] min-w-[19px] h-[19px] px-1 rounded-[5px] text-[10px] font-mono font-bold tabular-nums flex items-center justify-center shrink-0 transition-colors"
                      style={{
                        backgroundColor: isActive
                          ? "var(--theme-accent)"
                          : "transparent",
                        color: isActive ? "#ffffff" : "var(--theme-accent)",
                        border: "1.5px solid var(--theme-accent)",
                      }}
                    >
                      {idx + 1}
                    </span>
                    <span className="min-w-0 flex-1 leading-snug">
                      <span className="text-[12px] font-bold text-[var(--text-primary)]">
                        {callout.label}
                      </span>
                      {!hasTarget && (
                        <span className="text-[10px] font-mono text-[var(--text-faint)] ml-1.5">
                          (scroll view)
                        </span>
                      )}
                      <span className="block text-[11.5px] leading-relaxed text-[var(--text-secondary)] mt-0.5">
                        {callout.detail}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            /* Unboxed Hairline-Separated Takeaways */
            currentStep.highlights &&
            currentStep.highlights.length > 0 && (
              <ul className="pt-2.5 border-t border-[var(--border-color)]/55 space-y-1.5">
                {currentStep.highlights.slice(0, 3).map((item, idx) => {
                  const isSpoken = activeSegId === `step-highlight-${idx}`;
                  return (
                    <li
                      key={idx}
                      className={`flex items-start gap-2 text-[12px] leading-relaxed rounded-md transition-colors duration-200 ${
                        isSpoken
                          ? "text-[var(--text-primary)] font-medium bg-[var(--bg-secondary)] px-2 py-1 -mx-2"
                          : "text-[var(--text-secondary)]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="font-semibold shrink-0 select-none"
                        style={{ color: "var(--theme-accent)" }}
                      >
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  );
                })}
              </ul>
            )
          )}

          {/* Restrained Inline Launch Affordance */}
          {currentStep.action && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  stopNarration();
                  completeTour(tourId);
                  currentStep.action?.onClick();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)] hover:border-[var(--theme-accent)]/60 text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <span>{currentStep.action.label}</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: "var(--theme-accent)" }}
                />
              </button>
            </div>
          )}
        </div>

        {/* Crisp Footer Bar */}
        <div
          className="px-4 py-2.5 border-t border-[var(--border-color)]/65 flex items-center justify-between gap-2 rounded-b-xl"
          style={{ backgroundColor: "var(--bg-secondary)" }}
        >
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[32px] px-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Skip
          </button>

          {steps.length > 1 && steps.length <= 10 && (
            <div
              className="hidden sm:flex items-center gap-1"
              aria-label="Tutorial steps"
            >
              {steps.map((s, idx) => {
                const isActive = idx === stepIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      playSound("tick");
                      navigateStepImmediate(idx, false);
                    }}
                    title={`${idx + 1}. ${s.title}`}
                    aria-label={`Jump to step ${idx + 1}: ${s.title}`}
                    className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                      isActive ? "w-4" : "w-1.5 hover:opacity-80"
                    }`}
                    style={{
                      backgroundColor: isActive
                        ? "var(--theme-accent)"
                        : idx < stepIndex
                          ? "color-mix(in srgb, var(--theme-accent) 45%, transparent)"
                          : "var(--border-color)",
                    }}
                  />
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous step"
                className="min-h-[32px] px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] hover:border-[var(--theme-accent)]/60 text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                style={{ backgroundColor: "var(--bg-primary)" }}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="min-h-[32px] px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer hover:brightness-110 transition-all"
              style={{ backgroundColor: "var(--theme-accent)" }}
            >
              <span>{isLastStep ? "Done" : "Next"}</span>
              {isLastStep ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
