"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

export type AvatarPose = "sleeping" | "waving" | "thinking" | "explaining";

interface PoseMeta {
  src: string;
  alt: string;
}

const POSE_META: Record<AvatarPose, PoseMeta> = {
  sleeping: {
    src: "/avatars/sleeping.png",
    alt: "Assistant sleeping pose",
  },
  waving: {
    src: "/avatars/waving.png",
    alt: "Assistant waving hello",
  },
  thinking: {
    src: "/avatars/thinking.png",
    alt: "Assistant thinking about your question",
  },
  explaining: {
    src: "/avatars/explaining.png",
    alt: "Assistant explaining the answer",
  },
};

interface ChatAvatarProps {
  pose: AvatarPose;
  size: number;
  className?: string;
}

export function ChatAvatar({ pose, size, className }: ChatAvatarProps) {
  const [failedPoses, setFailedPoses] = useState<Set<AvatarPose>>(() => new Set());
  const shouldReduceMotion = useReducedMotion();
  const meta = POSE_META[pose];
  const hasFailed = failedPoses.has(pose);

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
        style={{ width: size, height: size }}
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
      style={{ width: size, height: size }}
      className={`relative inline-block shrink-0 overflow-hidden ${className ?? ""}`}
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
            src={meta.src}
            alt={meta.alt}
            width={size}
            height={size}
            sizes={`${size}px`}
            className="h-full w-full object-contain"
            onError={() => handleImageError(pose)}
          />
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
