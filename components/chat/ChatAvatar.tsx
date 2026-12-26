"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState, type CSSProperties } from "react";
import {
  AVATAR_MOTION_META,
  AVATAR_POSE_META,
  shouldAnimateAvatar,
  type AvatarMotionState,
  type AvatarPose,
} from "./avatarMotion";
import { usePageVisibility } from "./usePageVisibility";

interface ChatAvatarProps {
  motionState: AvatarMotionState;
  /** Fixed square pixel size. Omit when sizing via responsive CSS className. */
  size?: number;
  /** Responsive `sizes` attribute forwarded to `next/image`. */
  sizes?: string;
  /** Intrinsic width/height hint for `next/image` when `size` is omitted. */
  intrinsicSize?: number;
  /** Visual framing: `framed` for compact pills/headers, `companion` for floating desktop poses. */
  variant?: "framed" | "companion" | "launcher";
  className?: string;
}

export function ChatAvatar({
  motionState,
  size,
  sizes,
  intrinsicSize = 120,
  variant = "framed",
  className,
}: ChatAvatarProps) {
  const [failedPoses, setFailedPoses] = useState<Set<AvatarPose>>(() => new Set());
  const shouldReduceMotion = Boolean(useReducedMotion());
  const isPageVisible = usePageVisibility();

  const motionMeta = AVATAR_MOTION_META[motionState];
  const pose = motionMeta.pose;
  const poseMeta = AVATAR_POSE_META[pose];
  const hasFailed = failedPoses.has(pose);
  const canAnimate = shouldAnimateAvatar({
    reducedMotion: shouldReduceMotion,
    isPageVisible,
  });

  const resolvedIntrinsic = size ?? intrinsicSize;
  const resolvedSizes = sizes ?? `${resolvedIntrinsic}px`;
  const boxStyle = size !== undefined ? { width: size, height: size } : undefined;
  const showAmbientGlow = variant === "companion" || variant === "launcher";

  const handleImageError = (failedPose: AvatarPose) => {
    setFailedPoses((prev) => {
      if (prev.has(failedPose)) return prev;
      const next = new Set(prev);
      next.add(failedPose);
      return next;
    });
  };

  if (hasFailed) {
    return (
      <span
        aria-hidden="true"
        data-motion-state={motionState}
        data-pose={pose}
        data-motion-fallback="true"
        style={boxStyle}
        className={`inline-flex shrink-0 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent ${className ?? ""}`}
      >
        <svg
          className="h-1/2 w-1/2"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </span>
    );
  }

  return (
    <span
      data-motion-state={motionState}
      data-pose={pose}
      data-motion-paused={isPageVisible ? "false" : "true"}
      data-reduced-motion={shouldReduceMotion ? "true" : "false"}
      style={boxStyle}
      className={`relative inline-block shrink-0 ${variant === "framed" ? "overflow-hidden" : ""} ${className ?? ""}`}
    >
      {showAmbientGlow ? (
        <span
          aria-hidden="true"
          style={
            {
              "--avatar-glow-opacity": shouldReduceMotion
                ? 0.35
                : motionMeta.glowOpacity,
              background:
                "radial-gradient(ellipse at 50% 82%, var(--accent-glow) 0%, var(--accent-soft) 38%, transparent 72%)",
            } as CSSProperties
          }
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-3/5 transition-opacity duration-300 ${
            variant === "launcher" ? "companion-launcher-glow" : "avatar-companion-glow"
          }`}
        />
      ) : null}

      <span
        data-motion-paused={isPageVisible ? "false" : "true"}
        className={`avatar-motion-stage relative block h-full w-full ${
          !shouldReduceMotion ? motionMeta.motionClass : ""
        }`}
        style={
          !shouldReduceMotion && !canAnimate
            ? { animationPlayState: "paused" }
            : undefined
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={pose}
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <Image
              src={poseMeta.src}
              alt={poseMeta.alt}
              width={resolvedIntrinsic}
              height={resolvedIntrinsic}
              sizes={resolvedSizes}
              className="h-full w-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)]"
              onError={() => handleImageError(pose)}
            />
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}

export type { AvatarMotionState, AvatarPose };
