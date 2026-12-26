"use client";

import { useEffect, useState } from "react";

/**
 * Tracks whether the current browser tab is visible so repeating ambient
 * avatar animations pause automatically in background tabs.
 */
export function usePageVisibility(): boolean {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    const update = () => {
      setIsVisible(document.visibilityState !== "hidden");
    };

    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return isVisible;
}
