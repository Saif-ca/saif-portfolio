export type AvatarPose = "sleeping" | "waving" | "thinking" | "explaining";

export type AvatarMotionState =
  | "sleeping"
  | "wake"
  | "greeting"
  | "ready"
  | "thinking"
  | "explaining"
  | "error"
  | "returning_to_sleep";

export type AvatarMotionEvent =
  | "WAKE_HINT"
  | "WAKE_END"
  | "CHAT_OPEN"
  | "GREETING_DONE"
  | "REQUEST_START"
  | "RESPONSE_RECEIVED"
  | "REQUEST_ERROR"
  | "REQUEST_CANCELLED"
  | "ERROR_SETTLED"
  | "CHAT_CLOSE"
  | "SLEEP_SETTLED";

export interface AvatarMotionMeta {
  pose: AvatarPose;
  label: string;
  motionClass: string;
  glowOpacity: number;
  /** Automatic settle duration in ms when this state transitions back on a timer. */
  autoSettleMs: number | null;
  autoSettleEvent: AvatarMotionEvent | null;
}

export const AVATAR_POSE_META: Record<AvatarPose, { src: string; alt: string }> = {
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

export const AVATAR_MOTION_META: Record<AvatarMotionState, AvatarMotionMeta> = {
  sleeping: {
    pose: "sleeping",
    label: "Resting",
    motionClass: "avatar-motion-sleeping",
    glowOpacity: 0.35,
    autoSettleMs: null,
    autoSettleEvent: null,
  },
  wake: {
    pose: "sleeping",
    label: "Awake",
    motionClass: "avatar-motion-wake",
    glowOpacity: 0.65,
    autoSettleMs: 520,
    autoSettleEvent: "WAKE_END",
  },
  greeting: {
    pose: "waving",
    label: "Greeting",
    motionClass: "avatar-motion-greeting",
    glowOpacity: 0.8,
    autoSettleMs: 1150,
    autoSettleEvent: "GREETING_DONE",
  },
  ready: {
    pose: "waving",
    label: "Ready",
    motionClass: "avatar-motion-ready",
    glowOpacity: 0.55,
    autoSettleMs: null,
    autoSettleEvent: null,
  },
  thinking: {
    pose: "thinking",
    label: "Thinking",
    motionClass: "avatar-motion-thinking",
    glowOpacity: 0.85,
    autoSettleMs: null,
    autoSettleEvent: null,
  },
  explaining: {
    pose: "explaining",
    label: "Explaining",
    motionClass: "avatar-motion-explaining",
    glowOpacity: 0.72,
    autoSettleMs: null,
    autoSettleEvent: null,
  },
  error: {
    pose: "waving",
    label: "Recovering",
    motionClass: "avatar-motion-error",
    glowOpacity: 0.45,
    autoSettleMs: 650,
    autoSettleEvent: "ERROR_SETTLED",
  },
  returning_to_sleep: {
    pose: "sleeping",
    label: "Settling",
    motionClass: "avatar-motion-return-sleep",
    glowOpacity: 0.28,
    autoSettleMs: 480,
    autoSettleEvent: "SLEEP_SETTLED",
  },
};

/**
 * Pure state-transition reducer for the Living Avatar System (Phase 9A).
 *
 * Invalid or stale events are ignored safely so delayed callbacks can never
 * trigger fake answers or corrupt resting/open poses.
 */
export function transitionAvatarMotion(
  current: AvatarMotionState,
  event: AvatarMotionEvent
): AvatarMotionState {
  switch (event) {
    case "WAKE_HINT":
      return current === "sleeping" ? "wake" : current;

    case "WAKE_END":
      return current === "wake" ? "sleeping" : current;

    case "CHAT_OPEN":
      if (
        current === "sleeping" ||
        current === "wake" ||
        current === "returning_to_sleep"
      ) {
        return "greeting";
      }
      return current;

    case "GREETING_DONE":
      return current === "greeting" ? "ready" : current;

    case "REQUEST_START":
      if (
        current === "greeting" ||
        current === "ready" ||
        current === "explaining" ||
        current === "error"
      ) {
        return "thinking";
      }
      return current;

    case "RESPONSE_RECEIVED":
      return current === "thinking" ? "explaining" : current;

    case "REQUEST_ERROR":
      return current === "thinking" ? "error" : current;

    case "REQUEST_CANCELLED":
      return current === "thinking" ? "ready" : current;

    case "ERROR_SETTLED":
      return current === "error" ? "ready" : current;

    case "CHAT_CLOSE":
      if (current === "sleeping" || current === "wake") {
        return "sleeping";
      }
      if (current === "returning_to_sleep") {
        return current;
      }
      return "returning_to_sleep";

    case "SLEEP_SETTLED":
      return current === "returning_to_sleep" ? "sleeping" : current;

    default:
      return current;
  }
}

export function shouldAnimateAvatar({
  reducedMotion,
  isPageVisible,
}: {
  reducedMotion: boolean;
  isPageVisible: boolean;
}): boolean {
  return !reducedMotion && isPageVisible;
}
