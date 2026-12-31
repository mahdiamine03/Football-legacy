import React, { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ScrollableTabsProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  showButtons?: boolean;
  /** Optional key that triggers auto-scrolling the active button into view */
  activeKey?: string;
}

const DRAG_THRESHOLD_PX = 6;

export const ScrollableTabs: React.FC<ScrollableTabsProps> = ({
  children,
  className = "",
  containerClassName = "",
  showButtons = true,
  activeKey,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const isPointerDown = useRef(false);
  const hasDragged = useRef(false);
  const startX = useRef(0);
  const scrollLeftStart = useRef(0);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);
  }, []);

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => checkScroll();
    const handleNativeWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      // Convert vertical wheel into horizontal tab scrolling cleanly without scrolling the page
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaY !== 0) {
        const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
        const atEnd =
          el.scrollLeft >= el.scrollWidth - el.clientWidth - 1 && e.deltaY > 0;
        if (!atStart && !atEnd) {
          e.preventDefault();
          el.scrollLeft += e.deltaY;
        }
      }
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    el.addEventListener("wheel", handleNativeWheel, { passive: false });
    window.addEventListener("resize", checkScroll);

    const resizeObserver = new ResizeObserver(() => {
      checkScroll();
    });
    resizeObserver.observe(el);

    return () => {
      el.removeEventListener("scroll", handleScroll);
      el.removeEventListener("wheel", handleNativeWheel);
      window.removeEventListener("resize", checkScroll);
      resizeObserver.disconnect();
    };
  }, [children, checkScroll]);

  // Smoothly keep the active tab visible along the horizontal strip without disturbing vertical page scroll
  useEffect(() => {
    if (!activeKey) return;
    const el = scrollRef.current;
    if (!el) return;
    const activeEl =
      el.querySelector<HTMLElement>('[aria-selected="true"]') ||
      el.querySelector<HTMLElement>('[data-active="true"]');
    if (activeEl && el.scrollWidth > el.clientWidth) {
      const targetLeft = Math.max(
        0,
        activeEl.offsetLeft - el.clientWidth / 2 + activeEl.offsetWidth / 2,
      );
      el.scrollTo({
        left: targetLeft,
        behavior: "smooth",
      });
    }
  }, [activeKey]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = Math.max(240, Math.round(el.clientWidth * 0.65));
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = scrollRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    isPointerDown.current = true;
    hasDragged.current = false;
    startX.current = e.clientX;
    scrollLeftStart.current = el.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPointerDown.current) return;
    const el = scrollRef.current;
    if (!el) return;
    const delta = e.clientX - startX.current;
    if (!hasDragged.current && Math.abs(delta) > DRAG_THRESHOLD_PX) {
      hasDragged.current = true;
      setIsDraggingUI(true);
    }
    if (hasDragged.current) {
      e.preventDefault();
      el.scrollLeft = scrollLeftStart.current - delta * 1.25;
    }
  };

  const endDrag = () => {
    isPointerDown.current = false;
    if (isDraggingUI) {
      setIsDraggingUI(false);
    }
    // Reset hasDragged after the click event phase completes
    if (hasDragged.current) {
      setTimeout(() => {
        hasDragged.current = false;
      }, 0);
    }
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (hasDragged.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <div
      className={`relative group/tabs flex items-center w-full min-w-0 ${containerClassName}`}
    >
      {/* Left Scroll Button */}
      {showButtons && canScrollLeft && (
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Scroll tabs left"
          className="flex absolute left-0.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-lg paper-bg border border-[var(--border-color)] shadow-md items-center justify-center text-[var(--text-primary)] hover:border-[var(--theme-accent)] transition-colors cursor-pointer bg-[var(--bg-primary)]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}

      {/* Left Fade Indicator */}
      {canScrollLeft && (
        <div className="absolute left-0 top-0 bottom-0 w-10 pointer-events-none z-10 bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-primary)]/70 to-transparent" />
      )}

      {/* Scrollable Container */}
      <div
        ref={scrollRef}
        onMouseDown={handleMouseDown}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
        onMouseMove={handleMouseMove}
        onClickCapture={handleClickCapture}
        className={`flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar sm:custom-scrollbar select-none w-full min-w-0 py-1.5 px-1 ${
          isDraggingUI ? "cursor-grabbing" : "cursor-grab"
        } ${showButtons && canScrollLeft ? "pl-9" : ""} ${
          showButtons && canScrollRight ? "pr-9" : ""
        } ${className}`}
      >
        {children}
      </div>

      {/* Right Fade Indicator */}
      {canScrollRight && (
        <div className="absolute right-0 top-0 bottom-0 w-10 pointer-events-none z-10 bg-gradient-to-l from-[var(--bg-primary)] via-[var(--bg-primary)]/70 to-transparent" />
      )}

      {/* Right Scroll Button */}
      {showButtons && canScrollRight && (
        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Scroll tabs right"
          className="flex absolute right-0.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-lg paper-bg border border-[var(--border-color)] shadow-md items-center justify-center text-[var(--text-primary)] hover:border-[var(--theme-accent)] transition-colors cursor-pointer bg-[var(--bg-primary)]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
