export const MAIN_SCROLL_CONTAINER_ID = "main-scroll-container";

export function getMainScrollContainer(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return document.getElementById(MAIN_SCROLL_CONTAINER_ID);
}

export function getAppScrollTop(): number {
  const el = getMainScrollContainer();
  if (el) return el.scrollTop;
  if (typeof window !== "undefined") return window.scrollY || 0;
  return 0;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type ScrollTarget = HTMLElement | Window;

const activeAnimations = new WeakMap<object, () => void>();

function cancelScrollAnimation(target: ScrollTarget): void {
  const cancel = activeAnimations.get(target);
  if (cancel) {
    cancel();
    activeAnimations.delete(target);
  }
}

function readScrollTop(target: ScrollTarget): number {
  if (typeof Window !== "undefined" && target instanceof Window) {
    return target.scrollY || 0;
  }
  return (target as HTMLElement).scrollTop;
}

function readMaxScrollTop(target: ScrollTarget): number {
  if (typeof Window !== "undefined" && target instanceof Window) {
    const doc = document.documentElement;
    return Math.max(0, doc.scrollHeight - window.innerHeight);
  }
  const el = target as HTMLElement;
  return Math.max(0, el.scrollHeight - el.clientHeight);
}

function writeScrollTop(target: ScrollTarget, top: number): void {
  if (typeof Window !== "undefined" && target instanceof Window) {
    target.scrollTo(0, top);
  } else {
    (target as HTMLElement).scrollTop = top;
  }
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Smooth, GPU-friendly, user-interruptible scroll animation for any scroll container or window.
 * Cancels immediately if the user touches wheel, touch, pointer, or scroll keys.
 */
export function animateScrollToTop(
  target: ScrollTarget,
  rawTargetTop: number,
  behavior: "smooth" | "auto" = "smooth",
  customDurationMs?: number,
): void {
  cancelScrollAnimation(target);

  const maxTop = readMaxScrollTop(target);
  const targetTop = Math.max(0, Math.min(maxTop, rawTargetTop));
  const startTop = readScrollTop(target);
  const delta = targetTop - startTop;

  if (Math.abs(delta) <= 2) {
    writeScrollTop(target, targetTop);
    return;
  }

  if (behavior === "auto" || prefersReducedMotion() || Math.abs(delta) > 3600) {
    writeScrollTop(target, targetTop);
    return;
  }

  const duration =
    customDurationMs ??
    Math.round(Math.min(420, Math.max(190, 170 + Math.abs(delta) * 0.14)));

  let rafId = 0;
  let startTime: number | null = null;
  let stopped = false;

  const interruptEvents: Array<[EventTarget, string]> = [
    [target, "wheel"],
    [target, "touchstart"],
    [target, "pointerdown"],
    [typeof window !== "undefined" ? window : target, "keydown"],
  ];

  const onUserInput = (ev: Event) => {
    if (ev.type === "keydown") {
      const key = (ev as KeyboardEvent).key;
      if (
        key !== "ArrowUp" &&
        key !== "ArrowDown" &&
        key !== "PageUp" &&
        key !== "PageDown" &&
        key !== "Home" &&
        key !== "End" &&
        key !== " "
      ) {
        return;
      }
    }
    cleanup();
  };

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    interruptEvents.forEach(([evTarget, type]) => {
      evTarget.removeEventListener(type, onUserInput);
    });
    if (activeAnimations.get(target) === cleanup) {
      activeAnimations.delete(target);
    }
  };

  interruptEvents.forEach(([evTarget, type]) => {
    evTarget.addEventListener(type, onUserInput, { passive: true } as AddEventListenerOptions);
  });

  activeAnimations.set(target, cleanup);

  const step = (now: number) => {
    if (stopped) return;
    if (startTime === null) startTime = now;
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeOutCubic(progress);
    writeScrollTop(target, startTop + delta * eased);

    if (progress < 1) {
      rafId = window.requestAnimationFrame(step);
    } else {
      cleanup();
    }
  };

  rafId = window.requestAnimationFrame(step);
}

export function scrollContainerTo(
  container: HTMLElement | null,
  top: number,
  behavior: "smooth" | "auto" = "smooth",
  durationMs?: number,
): void {
  if (!container) return;
  animateScrollToTop(container, top, behavior, durationMs);
}

export function scrollElementIntoContainer(
  container: HTMLElement | null,
  target: HTMLElement | null,
  options?: {
    offsetTop?: number;
    block?: "start" | "center" | "nearest";
    behavior?: "smooth" | "auto";
    padding?: number;
  },
): void {
  if (!container || !target) return;
  const block = options?.block ?? "nearest";
  const offsetTop = options?.offsetTop ?? 12;
  const padding = options?.padding ?? 12;
  const behavior = options?.behavior ?? "smooth";

  const cRect = container.getBoundingClientRect();
  const tRect = target.getBoundingClientRect();
  const relTop = tRect.top - cRect.top;
  const relBottom = tRect.bottom - cRect.top;

  let desiredTop = container.scrollTop;

  if (block === "start") {
    desiredTop = container.scrollTop + relTop - offsetTop;
  } else if (block === "center") {
    desiredTop =
      container.scrollTop +
      relTop -
      container.clientHeight / 2 +
      tRect.height / 2;
  } else {
    if (relTop < padding) {
      desiredTop = container.scrollTop + relTop - padding;
    } else if (relBottom > container.clientHeight - padding) {
      desiredTop =
        container.scrollTop + (relBottom - (container.clientHeight - padding));
    } else {
      return;
    }
  }

  if (Math.abs(desiredTop - container.scrollTop) < 8) return;
  animateScrollToTop(container, desiredTop, behavior);
}

export function scrollAppTo(optionsOrX: ScrollToOptions | number, y?: number): void {
  const el = getMainScrollContainer();
  const target: ScrollTarget | null = el || (typeof window !== "undefined" ? window : null);
  if (!target) return;

  if (typeof optionsOrX === "number") {
    const top = y ?? 0;
    cancelScrollAnimation(target);
    if (el) {
      el.scrollTo(optionsOrX, top);
    } else {
      window.scrollTo(optionsOrX, top);
    }
    return;
  }

  const behavior: "smooth" | "auto" =
    optionsOrX.behavior === "smooth" && !prefersReducedMotion()
      ? "smooth"
      : "auto";

  if (optionsOrX.left === undefined && optionsOrX.top !== undefined) {
    animateScrollToTop(target, optionsOrX.top, behavior);
    return;
  }

  cancelScrollAnimation(target);
  const normalized: ScrollToOptions = { ...optionsOrX, behavior };
  if (el) {
    el.scrollTo(normalized);
  } else {
    window.scrollTo(normalized);
  }
}

/**
 * Smoothly scrolls the active app scroll container back to the top.
 */
export function scrollAppToTop(behavior: "smooth" | "auto" = "smooth"): void {
  const currentTop = getAppScrollTop();
  if (currentTop <= 2) return;
  scrollAppTo({ top: 0, behavior });
}

/**
 * Returns true if the given element is currently a vertically scrollable container.
 */
export function isElementScrollable(el: HTMLElement | null): boolean {
  if (!el || typeof window === "undefined") return false;
  const style = window.getComputedStyle(el);
  const overflowY = style.overflowY;
  const allowsScroll =
    overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay";
  return allowsScroll && el.scrollHeight > el.clientHeight + 4;
}

/**
 * Finds the nearest vertically scrollable ancestor for a target element,
 * falling back to `#main-scroll-container`.
 */
export function findNearestScrollContainer(
  target: HTMLElement | null,
): HTMLElement | null {
  let node = target?.parentElement ?? null;
  while (node && node !== document.body && node !== document.documentElement) {
    if (isElementScrollable(node)) return node;
    node = node.parentElement;
  }
  return getMainScrollContainer();
}

/**
 * Scrolls a dedicated split-pane workspace container to top when active on desktop,
 * or falls back cleanly to the main app scroll container on mobile/tablet.
 */
export function scrollWorkspaceToTop(
  workspaceEl: HTMLElement | null,
  behavior: "smooth" | "auto" = "smooth",
): void {
  if (workspaceEl && isElementScrollable(workspaceEl)) {
    if (workspaceEl.scrollTop > 2) {
      animateScrollToTop(workspaceEl, 0, behavior);
    }
    if (getAppScrollTop() > 8) {
      scrollAppTo({ top: 0, behavior: "auto" });
    }
    return;
  }
  scrollAppToTop(behavior);
}

/**
 * Smoothly aligns a target element near the top of the app scroll viewport
 * (or its active split-pane scroll container) with comfortable header clearance.
 */
export function scrollElementIntoAppView(
  target: HTMLElement | null,
  offsetTop = 88,
  behavior: "smooth" | "auto" = "smooth",
): void {
  if (!target) return;
  const nearest = findNearestScrollContainer(target);
  const mainScroller = getMainScrollContainer();
  const scroller = nearest || mainScroller;
  const effectiveOffset =
    scroller && scroller !== mainScroller ? Math.min(offsetTop, 16) : offsetTop;
  const rect = target.getBoundingClientRect();

  if (scroller) {
    const scrollerRect = scroller.getBoundingClientRect();
    const targetTop = Math.max(
      0,
      scroller.scrollTop + (rect.top - scrollerRect.top) - effectiveOffset,
    );
    const delta = Math.abs(targetTop - scroller.scrollTop);
    if (delta < 12) return;
    animateScrollToTop(scroller, targetTop, behavior);
    return;
  }

  if (typeof window === "undefined") return;
  const targetTop = Math.max(0, (window.scrollY || 0) + rect.top - offsetTop);
  const delta = Math.abs(targetTop - (window.scrollY || 0));
  if (delta < 12) return;
  animateScrollToTop(window, targetTop, behavior);
}

/**
 * Defers a scroll measurement until React layout and transition exit/enter frames settle.
 */
export function scheduleScrollAfterSettle(
  callback: () => void,
  delayMs = 45,
): () => void {
  let cancelled = false;
  let raf1 = 0;
  let raf2 = 0;
  const timer = window.setTimeout(() => {
    if (cancelled) return;
    raf1 = window.requestAnimationFrame(() => {
      if (cancelled) return;
      raf2 = window.requestAnimationFrame(() => {
        if (!cancelled) callback();
      });
    });
  }, delayMs);

  return () => {
    cancelled = true;
    window.clearTimeout(timer);
    if (raf1) window.cancelAnimationFrame(raf1);
    if (raf2) window.cancelAnimationFrame(raf2);
  };
}
