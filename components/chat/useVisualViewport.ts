"use client";

import { useEffect, useState } from "react";

export interface MobileViewportMetrics {
  top: number;
  height: number;
  isConstrained: boolean;
}

const KEYBOARD_DELTA_PX = 100;
const SHORT_VIEWPORT_PX = 520;
const PINCH_ZOOM_THRESHOLD = 1.05;

export function isLikelyMobileOrTouch(): boolean {
  if (typeof window === "undefined") return false;
  if (window.innerWidth < 640) return true;
  if (typeof window.matchMedia === "function") {
    return window.matchMedia("(pointer: coarse)").matches;
  }
  return false;
}

function readMetrics(): MobileViewportMetrics | null {
  if (typeof window === "undefined" || !isLikelyMobileOrTouch()) {
    return null;
  }

  const vv = window.visualViewport;
  if (!vv) {
    return null;
  }

  // Avoid overriding layout while the visitor is actively pinch-zooming.
  if (vv.scale > PINCH_ZOOM_THRESHOLD) {
    return null;
  }

  const top = Math.max(0, Math.round(vv.offsetTop));
  const height = Math.max(0, Math.round(vv.height));
  const layoutHeight = window.innerHeight || height;
  const isConstrained =
    layoutHeight - height > KEYBOARD_DELTA_PX || height < SHORT_VIEWPORT_PX;

  return { top, height, isConstrained };
}

/**
 * Tracks the active Visual Viewport on mobile/touch viewports so the open
 * chat panel can stay fully visible above the software keyboard without
 * hardcoded keyboard heights or forced page scrolling.
 *
 * Returns `null` on desktop, during pinch-zoom, or when Visual Viewport is
 * unavailable (so normal CSS positioning applies as fallback).
 */
export function useVisualViewport(enabled: boolean): MobileViewportMetrics | null {
  const [metrics, setMetrics] = useState<MobileViewportMetrics | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const next = readMetrics();
      setMetrics((prev) => {
        if (prev === next) return prev;
        if (
          prev &&
          next &&
          prev.top === next.top &&
          prev.height === next.height &&
          prev.isConstrained === next.isConstrained
        ) {
          return prev;
        }
        return next;
      });
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    // Initial measurement when opening the panel.
    scheduleUpdate();

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener("resize", scheduleUpdate);
      vv.addEventListener("scroll", scheduleUpdate);
    }
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("orientationchange", scheduleUpdate);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (vv) {
        vv.removeEventListener("resize", scheduleUpdate);
        vv.removeEventListener("scroll", scheduleUpdate);
      }
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("orientationchange", scheduleUpdate);
    };
  }, [enabled]);

  return enabled ? metrics : null;
}
