"use client";

import { useEffect, useState } from "react";

export const DESKTOP_COMPANION_MEDIA_QUERY =
  "(min-width: 1024px) and (min-height: 600px) and (pointer: fine)";

export const COMPANION_CLEARANCE_MARGIN_PX = 8;

export interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface CompanionClearance {
  restingClear: boolean;
  openClear: boolean;
}

/**
 * Pure overlap check with a configurable safety margin in CSS pixels.
 */
export function rectsOverlap(
  a: RectBox,
  b: RectBox,
  margin: number = COMPANION_CLEARANCE_MARGIN_PX
): boolean {
  return (
    a.left < b.right + margin &&
    a.right > b.left - margin &&
    a.top < b.bottom + margin &&
    a.bottom > b.top - margin
  );
}

/**
 * Fixed viewport footprint of the 120px resting desktop companion + pill
 * anchored at `bottom-6 right-6` (24px inset).
 */
export function getRestingCompanionRect(
  viewportWidth: number,
  viewportHeight: number
): RectBox {
  return {
    left: viewportWidth - 144,
    right: viewportWidth - 24,
    top: viewportHeight - 186,
    bottom: viewportHeight - 24,
  };
}

/**
 * Fixed viewport footprint of the 156px open desktop companion anchored
 * immediately left of the 380px chat panel (`right-[calc(1.5rem+380px+0.75rem)] bottom-6`).
 */
export function getOpenCompanionRect(
  viewportWidth: number,
  viewportHeight: number
): RectBox {
  return {
    left: viewportWidth - 572,
    right: viewportWidth - 416,
    top: viewportHeight - 180,
    bottom: viewportHeight - 24,
  };
}

/**
 * Returns true only when the companion footprint does not overlap any visible
 * content obstacle rect.
 */
export function canPlaceCompanionRect({
  companionRect,
  obstacles,
  margin = COMPANION_CLEARANCE_MARGIN_PX,
}: {
  companionRect: RectBox;
  obstacles: readonly RectBox[];
  margin?: number;
}): boolean {
  return !obstacles.some((obstacle) =>
    rectsOverlap(companionRect, obstacle, margin)
  );
}

/**
 * Pure eligibility check shared across runtime logic and unit tests.
 * Keeps coarse-pointer/touch tablets, keyboard-constrained visual viewports,
 * and content-obstructed layouts on the compact avatar placement.
 */
export function isDesktopCompanionEligible({
  matchesMediaQuery,
  isKeyboardConstrained,
  hasClearSpace = true,
}: {
  matchesMediaQuery: boolean;
  isKeyboardConstrained: boolean;
  hasClearSpace?: boolean;
}): boolean {
  return matchesMediaQuery && !isKeyboardConstrained && hasClearSpace;
}

function collectObstacleRects(viewportHeight: number): RectBox[] {
  const obstacles: RectBox[] = [];

  const pushIfVisible = (rect: DOMRect, horizontalInset = 0) => {
    if (rect.width <= 0 || rect.height <= 0) return;
    if (rect.bottom <= 0 || rect.top >= viewportHeight) return;
    const left = rect.left + horizontalInset;
    const right = rect.right - horizontalInset;
    if (right <= left) return;
    obstacles.push({
      left,
      top: rect.top,
      right,
      bottom: rect.bottom,
    });
  };

  // Hero text/CTA elements (the right 35% of the Hero is intentionally clear).
  const heroNodes = document.querySelectorAll("#hero h1, #hero [data-hero-copy]");
  heroNodes.forEach((node) => {
    pushIfVisible(node.getBoundingClientRect());
  });

  // Every non-hero section's centered container (`px-8` = 32px horizontal padding on sm+).
  const sectionContainers = document.querySelectorAll(
    "main > section:not(#hero) > div"
  );
  sectionContainers.forEach((node) => {
    pushIfVisible(node.getBoundingClientRect(), 32);
  });

  // Footer text and links (avoid covering "Back to top ↑").
  const footerNodes = document.querySelectorAll("footer p, footer a");
  footerNodes.forEach((node) => {
    pushIfVisible(node.getBoundingClientRect());
  });

  return obstacles;
}

/**
 * Reports whether the current viewport matches the fine-pointer desktop size
 * thresholds for the larger avatar companion.
 */
export function useDesktopCompanion(): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mql = window.matchMedia(DESKTOP_COMPANION_MEDIA_QUERY);
    const update = () => setMatches(mql.matches);
    update();

    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", update);
      return () => mql.removeEventListener("change", update);
    }

    // Legacy fallback for older Safari versions.
    mql.addListener(update);
    return () => mql.removeListener(update);
  }, []);

  return matches;
}

/**
 * Tracks whether the fixed resting (120px) and open (156px) desktop companion
 * footprints have genuinely unobstructed space against the current page geometry.
 * Defaults to `false` so SSR / scrolled anchor reloads never flash over content.
 */
export function useCompanionClearance(enabled: boolean): CompanionClearance {
  const [clearance, setClearance] = useState<CompanionClearance>({
    restingClear: false,
    openClear: false,
  });

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      return;
    }

    let rafId: number | null = null;

    const measure = () => {
      rafId = null;
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = document.documentElement.clientHeight || window.innerHeight;
      const obstacles = collectObstacleRects(vh);

      const restingClear = canPlaceCompanionRect({
        companionRect: getRestingCompanionRect(vw, vh),
        obstacles,
      });
      const openClear = canPlaceCompanionRect({
        companionRect: getOpenCompanionRect(vw, vh),
        obstacles,
      });

      setClearance((prev) => {
        if (prev.restingClear === restingClear && prev.openClear === openClear) {
          return prev;
        }
        return { restingClear, openClear };
      });
    };

    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(measure);
    };

    scheduleMeasure();

    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", scheduleMeasure);
    window.addEventListener("orientationchange", scheduleMeasure);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(scheduleMeasure);
      resizeObserver.observe(document.body);
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("orientationchange", scheduleMeasure);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [enabled]);

  return enabled ? clearance : { restingClear: false, openClear: false };
}
