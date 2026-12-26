"use client";

import { useEffect, useState } from "react";

export const DESKTOP_COMPANION_MEDIA_QUERY =
  "(min-width: 1024px) and (min-height: 600px) and (pointer: fine)";

/**
 * Pure eligibility check shared across runtime logic and unit tests.
 * Keeps coarse-pointer/touch tablets and keyboard-constrained visual viewports
 * on the compact avatar layout even when layout dimensions meet desktop size.
 */
export function isDesktopCompanionEligible({
  matchesMediaQuery,
  isKeyboardConstrained,
}: {
  matchesMediaQuery: boolean;
  isKeyboardConstrained: boolean;
}): boolean {
  return matchesMediaQuery && !isKeyboardConstrained;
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
