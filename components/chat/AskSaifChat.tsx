"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { SHOW_PROJECT_EVENT } from "../ProjectDetailsToggle";
import {
  AVATAR_MOTION_META,
  transitionAvatarMotion,
  type AvatarMotionState,
} from "./avatarMotion";
import { ChatAvatar } from "./ChatAvatar";
import { isSafeResumePath, parseAllowedAction, type AllowedAction } from "./chatActions";
import {
  DESKTOP_COMPANION_MEDIA_QUERY,
  isDesktopCompanionEligible,
  useCompanionClearance,
  useDesktopCompanion,
} from "./useDesktopCompanion";
import { isLikelyMobileOrTouch, useVisualViewport } from "./useVisualViewport";

const MAX_MESSAGE_LENGTH = 200;
const REQUEST_TIMEOUT_MS = 12_000;
const CLIENT_COOLDOWN_MS = 1_200;

interface QuickQuestion {
  label: string;
  query: string;
}

const QUICK_QUESTIONS: readonly QuickQuestion[] = [
  { label: "Education", query: "Where did you study?" },
  { label: "Projects", query: "What are your projects?" },
  { label: "Skills", query: "What are your skills?" },
  { label: "Resume", query: "Can I download your resume?" },
  { label: "Contact", query: "How can I contact you?" },
];

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  action?: AllowedAction | null;
  suggestions?: string[];
}

interface ChatError {
  message: string;
  retryQuery: string;
}

interface ActiveRequest {
  id: number;
  controller: AbortController;
  query: string;
  timedOut: boolean;
}

interface AskSaifChatProps {
  shortName: string;
  resumeUrl: string;
}

function makeMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Hides the outgoing header avatar on frame 0 of panel exit so it never
 * coexists with the closed launcher's sleeping avatar during close, Escape,
 * navigation close, or rapid reopen (R-007). Reserves its box so the header
 * title does not shift during the exit fade.
 */
function PanelHeaderAvatar({
  motionState,
  size,
}: {
  motionState: AvatarMotionState;
  size: number;
}) {
  const isPresent = useIsPresent();

  if (!isPresent) {
    return (
      <span
        aria-hidden="true"
        style={{ width: size, height: size }}
        className="inline-block shrink-0"
      />
    );
  }

  return (
    <ChatAvatar
      motionState={motionState}
      size={size}
      variant="framed"
      className="rounded-full bg-surface-elevated"
    />
  );
}

/**
 * Unmounts the floating desktop companion immediately when exiting so only
 * one animated avatar ever exists during close handoff (R-007).
 */
function DesktopCompanionAvatar({
  motionState,
}: {
  motionState: AvatarMotionState;
}) {
  const isPresent = useIsPresent();
  if (!isPresent) return null;

  return (
    <ChatAvatar
      motionState={motionState}
      size={156}
      sizes="156px"
      variant="companion"
    />
  );
}

export function AskSaifChat({ shortName, resumeUrl }: AskSaifChatProps) {
  const shouldReduceMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [motionState, dispatchMotion] = useReducer(transitionAvatarMotion, "sleeping");
  const [inputValue, setInputValue] = useState("");
  const [validationHint, setValidationHint] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [isCheckingResume, setIsCheckingResume] = useState(false);
  const [liveStatus, setLiveStatus] = useState("");

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const messageLogRef = useRef<HTMLDivElement | null>(null);
  const openFocusTimerRef = useRef<number | null>(null);
  const closeFocusTimerRef = useRef<number | null>(null);
  const requestIdRef = useRef(0);
  const activeRequestRef = useRef<ActiveRequest | null>(null);
  const inFlightRef = useRef(false);
  const lastSentAtRef = useRef(0);
  const isOpenRef = useRef(false);
  const mountedRef = useRef(true);

  const mobileViewport = useVisualViewport(isOpen);
  const isKeyboardConstrained = Boolean(mobileViewport?.isConstrained);
  const matchesDesktopCompanion = useDesktopCompanion();
  const clearance = useCompanionClearance(matchesDesktopCompanion);
  const showLargeResting = isDesktopCompanionEligible({
    matchesMediaQuery: matchesDesktopCompanion,
    isKeyboardConstrained: false,
    hasClearSpace: clearance.restingClear,
  });
  const showDesktopCompanion = isDesktopCompanionEligible({
    matchesMediaQuery: matchesDesktopCompanion,
    isKeyboardConstrained,
    hasClearSpace: clearance.openClear,
  });

  // Advance timed motion states (wake, greeting, error recovery, return to sleep)
  // and always clear pending timers when the state changes or component unmounts.
  useEffect(() => {
    const meta = AVATAR_MOTION_META[motionState];
    if (meta.autoSettleMs === null || meta.autoSettleEvent === null) {
      return;
    }
    const nextEvent = meta.autoSettleEvent;
    const timerId = window.setTimeout(() => {
      dispatchMotion(nextEvent);
    }, meta.autoSettleMs);
    return () => {
      window.clearTimeout(timerId);
    };
  }, [motionState]);

  const cancelActiveRequest = useCallback((): string | null => {
    requestIdRef.current += 1;
    const active = activeRequestRef.current;
    activeRequestRef.current = null;
    inFlightRef.current = false;
    if (active) {
      active.controller.abort();
      return active.query;
    }
    return null;
  }, []);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (openFocusTimerRef.current !== null) {
        window.clearTimeout(openFocusTimerRef.current);
        openFocusTimerRef.current = null;
      }
      if (closeFocusTimerRef.current !== null) {
        window.clearTimeout(closeFocusTimerRef.current);
        closeFocusTimerRef.current = null;
      }
      cancelActiveRequest();
    };
  }, [cancelActiveRequest]);

  // Scroll the internal message log container directly (avoid scrollIntoView,
  // which can force the background page to scroll on mobile browsers).
  useEffect(() => {
    if (!isOpen) return;
    const container = messageLogRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  }, [messages, isLoading, error, isOpen, isKeyboardConstrained, shouldReduceMotion]);

  const handleClose = useCallback(
    ({ restoreFocus = true }: { restoreFocus?: boolean } = {}) => {
      if (openFocusTimerRef.current !== null) {
        window.clearTimeout(openFocusTimerRef.current);
        openFocusTimerRef.current = null;
      }
      if (closeFocusTimerRef.current !== null) {
        window.clearTimeout(closeFocusTimerRef.current);
        closeFocusTimerRef.current = null;
      }
      const cancelledQuery = cancelActiveRequest();
      setIsLoading(false);
      setIsOpen(false);
      dispatchMotion("CHAT_CLOSE");
      setValidationHint(null);
      setActionFeedback(null);
      if (cancelledQuery) {
        // Keep a cancelled request retryable when the user reopens the chat.
        setError({
          message: "Previous request was cancelled when the chat was closed.",
          retryQuery: cancelledQuery,
        });
        lastSentAtRef.current = 0;
      }
      setLiveStatus("Chat closed");
      if (restoreFocus) {
        closeFocusTimerRef.current = window.setTimeout(() => {
          closeFocusTimerRef.current = null;
          launcherRef.current?.focus({ preventScroll: true });
        }, 0);
      }
    },
    [cancelActiveRequest]
  );

  const handleOpen = useCallback(() => {
    const mobileOrTouch = isLikelyMobileOrTouch();
    if (closeFocusTimerRef.current !== null) {
      window.clearTimeout(closeFocusTimerRef.current);
      closeFocusTimerRef.current = null;
    }
    setIsOpen(true);
    dispatchMotion("CHAT_OPEN");
    setValidationHint(null);
    setActionFeedback(null);
    setLiveStatus(`Ask ${shortName} chat opened. Ready for your question.`);
    if (openFocusTimerRef.current !== null) {
      window.clearTimeout(openFocusTimerRef.current);
    }
    openFocusTimerRef.current = window.setTimeout(() => {
      openFocusTimerRef.current = null;
      if (mobileOrTouch) {
        // Focus the non-editable dialog heading on mobile/touch so opening
        // the chat does not automatically summon the software keyboard.
        titleRef.current?.focus({ preventScroll: true });
      } else {
        inputRef.current?.focus({ preventScroll: true });
      }
    }, 60);
  }, [shortName]);

  // Escape key closes panel and restores launcher focus.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose]);

  const sendMessage = useCallback(
    async (
      rawQuery: string,
      { appendUser = true, clearInput = false }: { appendUser?: boolean; clearInput?: boolean } = {}
    ) => {
      const trimmed = rawQuery.trim();
      setValidationHint(null);
      setActionFeedback(null);

      if (!trimmed) {
        setValidationHint("Please type a short question first.");
        return;
      }

      if (trimmed.length > MAX_MESSAGE_LENGTH) {
        setValidationHint(`Please keep your question within ${MAX_MESSAGE_LENGTH} characters.`);
        return;
      }

      if (inFlightRef.current) {
        return;
      }

      const now = Date.now();
      if (now - lastSentAtRef.current < CLIENT_COOLDOWN_MS) {
        setValidationHint("Please wait a moment before sending another question.");
        return;
      }

      inFlightRef.current = true;
      lastSentAtRef.current = now;
      setError(null);
      setIsLoading(true);
      dispatchMotion("REQUEST_START");
      setLiveStatus("Thinking...");
      if (clearInput) {
        setInputValue("");
      }

      if (appendUser) {
        setMessages((prev) => [
          ...prev,
          { id: makeMessageId(), role: "user", text: trimmed },
        ]);
      }

      const controller = new AbortController();
      const requestId = ++requestIdRef.current;
      const requestEntry: ActiveRequest = {
        id: requestId,
        controller,
        query: trimmed,
        timedOut: false,
      };
      activeRequestRef.current = requestEntry;

      const isOwner = () =>
        mountedRef.current &&
        isOpenRef.current &&
        requestIdRef.current === requestId &&
        activeRequestRef.current?.id === requestId;

      const timeoutId = window.setTimeout(() => {
        if (activeRequestRef.current?.id === requestId) {
          requestEntry.timedOut = true;
          controller.abort();
        }
      }, REQUEST_TIMEOUT_MS);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: trimmed }),
          signal: controller.signal,
        });

        let payload: unknown = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        if (!isOwner()) return;

        if (!response.ok) {
          const detail =
            payload &&
            typeof payload === "object" &&
            "detail" in payload &&
            typeof (payload as { detail?: unknown }).detail === "string"
              ? (payload as { detail: string }).detail
              : "Could not get an answer right now. Please try again.";
          throw new Error(detail);
        }

        if (
          !payload ||
          typeof payload !== "object" ||
          typeof (payload as { answer?: unknown }).answer !== "string"
        ) {
          throw new Error("Received an unexpected response from the server.");
        }

        const data = payload as {
          answer: string;
          action?: unknown;
          suggestions?: unknown;
        };

        const allowedAction = parseAllowedAction(data.action);
        const safeSuggestions = Array.isArray(data.suggestions)
          ? data.suggestions
              .filter(
                (item): item is string =>
                  typeof item === "string" &&
                  item.trim().length > 0 &&
                  item.trim().length <= MAX_MESSAGE_LENGTH
              )
              .slice(0, 4)
          : [];

        if (!isOwner()) return;

        setMessages((prev) => [
          ...prev,
          {
            id: makeMessageId(),
            role: "assistant",
            text: data.answer,
            action: allowedAction,
            suggestions: safeSuggestions,
          },
        ]);
        dispatchMotion("RESPONSE_RECEIVED");
        // The role="log" message region announces the new assistant answer text directly.
        setLiveStatus("");
      } catch (err) {
        const isAbort = err instanceof DOMException && err.name === "AbortError";
        // Suppress deliberate cancellation errors and stale completions.
        if (!isOwner() || (isAbort && !requestEntry.timedOut)) return;

        const message = isAbort
          ? "The request timed out. Please check your connection and try again."
          : err instanceof Error && err.message
            ? err.message
            : "Network error. Please try again.";

        setError({ message, retryQuery: trimmed });
        // Allow an explicit retry without waiting for the client cooldown.
        lastSentAtRef.current = 0;
        // Do not show "explaining" when no real answer arrived.
        dispatchMotion("REQUEST_ERROR");
        setLiveStatus("");
      } finally {
        window.clearTimeout(timeoutId);
        // Only the owning request may clear active request state.
        if (activeRequestRef.current?.id === requestId) {
          activeRequestRef.current = null;
          inFlightRef.current = false;
          if (mountedRef.current) {
            setIsLoading(false);
          }
        }
      }
    },
    []
  );

  const handleAction = useCallback(
    async (action: AllowedAction) => {
      setActionFeedback(null);

      if (action.kind === "download_resume") {
        if (!isSafeResumePath(resumeUrl)) {
          setActionFeedback("Resume download is currently unavailable.");
          setLiveStatus("Resume download is currently unavailable.");
          return;
        }
        setIsCheckingResume(true);
        try {
          let checkRes = await fetch(resumeUrl, { method: "HEAD" });
          if (checkRes.status === 405) {
            checkRes = await fetch(resumeUrl, { method: "GET" });
          }
          if (!checkRes.ok) {
            setActionFeedback("Resume download is currently unavailable.");
            setLiveStatus("Resume download is currently unavailable.");
            return;
          }
          const link = document.createElement("a");
          link.href = resumeUrl;
          link.download = resumeUrl.split("/").pop() || "resume.pdf";
          link.rel = "noopener";
          document.body.appendChild(link);
          link.click();
          link.remove();
          setActionFeedback("Resume download started.");
          setLiveStatus("Resume download started.");
        } catch {
          setActionFeedback("Resume download is currently unavailable.");
          setLiveStatus("Resume download is currently unavailable.");
        } finally {
          if (mountedRef.current) {
            setIsCheckingResume(false);
          }
        }
        return;
      }

      // Guard against triggering section navigation while a new request is pending.
      if (inFlightRef.current) return;

      // On narrow mobile screens, route through handleClose so request cleanup is consistent.
      if (window.innerWidth < 640) {
        handleClose({ restoreFocus: false });
      }

      if (action.kind === "show_project") {
        // Let ProjectDetailsToggle perform the single scroll + visible focus once expanded,
        // avoiding competing smooth scrolls and offscreen focus on mobile.
        window.dispatchEvent(
          new CustomEvent(SHOW_PROJECT_EVENT, { detail: { slug: action.slug } })
        );
        return;
      }

      const target = document.getElementById(action.targetId);
      if (target) {
        target.scrollIntoView({
          behavior: shouldReduceMotion ? "auto" : "smooth",
          block: "start",
        });
      }

      // Move focus cleanly to the destination heading without re-scrolling.
      window.setTimeout(() => {
        const heading = document.getElementById(`${action.targetId}-heading`);
        const focusTarget = heading ?? target;
        if (focusTarget) {
          if (!focusTarget.hasAttribute("tabindex")) {
            focusTarget.setAttribute("tabindex", "-1");
          }
          focusTarget.focus({ preventScroll: true });
        }
      }, 120);
    },
    [handleClose, resumeUrl, shouldReduceMotion]
  );

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(inputValue, { clearInput: true });
  };

  const statusText = isLoading
    ? "Thinking..."
    : motionState === "explaining"
      ? "Answered"
      : motionState === "error"
        ? "Could not reach assistant"
        : "Ready for your question";

  const handleLauncherPointerEnter = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "touch") return;
    dispatchMotion("WAKE_HINT");
  };

  const handleLauncherFocus = (event: React.FocusEvent<HTMLButtonElement>) => {
    try {
      if (event.currentTarget.matches(":focus-visible")) {
        dispatchMotion("WAKE_HINT");
      }
    } catch {
      dispatchMotion("WAKE_HINT");
    }
  };

  return (
    <>
      {/* Screen-reader live region */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveStatus}
      </div>

      {/* Closed floating launcher — single ChatAvatar scales from 44px mobile to 120px desktop */}
      {!isOpen ? (
        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 sm:bottom-6 sm:right-6">
          <button
            ref={launcherRef}
            type="button"
            onClick={handleOpen}
            onPointerEnter={handleLauncherPointerEnter}
            onPointerLeave={() => dispatchMotion("WAKE_END")}
            onFocus={handleLauncherFocus}
            onBlur={() => dispatchMotion("WAKE_END")}
            aria-expanded={false}
            aria-controls="ask-saif-panel"
            aria-label={`Open Ask ${shortName} chat`}
            data-companion-mode={showLargeResting ? "large" : "compact"}
            className="companion-launcher-btn group cursor-pointer"
          >
            <ChatAvatar
              motionState={motionState}
              variant="launcher"
              intrinsicSize={120}
              sizes={`${DESKTOP_COMPANION_MEDIA_QUERY} 120px, 44px`}
              className="companion-launcher-avatar"
            />
            <span className="companion-launcher-pill">
              <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-text transition-colors duration-200 group-hover:text-accent">
                Ask {shortName}
              </span>
            </span>
          </button>
        </div>
      ) : null}

      {/* Open chat dialog + single desktop companion (adjacent, never duplicated in header) */}
      <AnimatePresence>
        {isOpen && showDesktopCompanion ? (
          <motion.div
            key="ask-saif-companion"
            aria-hidden="true"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed bottom-6 right-[calc(1.5rem+380px+0.75rem)] z-50"
          >
            <DesktopCompanionAvatar motionState={motionState} />
          </motion.div>
        ) : null}

        {isOpen ? (
          <motion.section
            key="ask-saif-panel"
            id="ask-saif-panel"
            role="dialog"
            aria-modal="false"
            aria-labelledby="ask-saif-title"
            data-companion-mode={showDesktopCompanion ? "large" : "compact"}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={
              isKeyboardConstrained && mobileViewport
                ? {
                    top: `${mobileViewport.top + 8}px`,
                    bottom: "auto",
                    maxHeight: `${Math.max(180, mobileViewport.height - 16)}px`,
                  }
                : undefined
            }
            className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 flex max-h-[min(78dvh,560px)] flex-col overflow-hidden rounded-card border border-border-strong bg-surface/98 shadow-2xl backdrop-blur-md sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[380px] sm:max-h-[min(76dvh,580px)]"
          >
            {/* Header */}
            <header
              className={`flex shrink-0 items-center justify-between gap-3 border-b border-border bg-bg/80 px-4 ${
                isKeyboardConstrained ? "py-2" : "py-3"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                {!showDesktopCompanion ? (
                  <PanelHeaderAvatar
                    motionState={motionState}
                    size={isKeyboardConstrained ? 40 : 52}
                  />
                ) : null}
                <div className="min-w-0">
                  <h2
                    ref={titleRef}
                    id="ask-saif-title"
                    tabIndex={-1}
                    className="truncate rounded-[var(--radius-sm)] font-heading text-base font-semibold text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Ask {shortName}
                  </h2>
                  <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-text-subtle">
                    <span
                      className={`inline-block h-1.5 w-1.5 rounded-full ${
                        isLoading ? "bg-accent" : "bg-accent/70"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{statusText}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleClose()}
                aria-label="Close chat"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-button border border-border bg-surface text-text-muted transition-colors duration-200 hover:border-accent-border hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </header>

            {/* Message area — live log announces new assistant answers directly */}
            <div
              ref={messageLogRef}
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              aria-label={`Chat messages with ${shortName}`}
              className={`min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 ${
                isKeyboardConstrained ? "py-2.5" : "py-4"
              }`}
            >
              {messages.length === 0 ? (
                <div className="rounded-button border border-border bg-bg/60 p-3.5 text-sm leading-relaxed text-text-muted">
                  Hi! Ask a question about education, projects, skills, experience, resume, or
                  how to get in touch.
                </div>
              ) : null}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap break-words rounded-button px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "border border-accent-border bg-accent-soft text-text"
                        : "border border-border bg-bg/90 text-text-muted"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.role === "assistant" && msg.action ? (
                    <button
                      type="button"
                      disabled={
                        msg.action.kind === "download_resume" ? isCheckingResume : isLoading
                      }
                      onClick={() => void handleAction(msg.action!)}
                      className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-button border border-accent-border bg-surface-elevated px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-accent transition-colors duration-200 hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span>
                        {msg.action.kind === "download_resume" && isCheckingResume
                          ? "Checking..."
                          : msg.action.label}
                      </span>
                      <span aria-hidden="true">→</span>
                    </button>
                  ) : null}

                  {msg.role === "assistant" && msg.suggestions && msg.suggestions.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          disabled={isLoading}
                          onClick={() => void sendMessage(suggestion)}
                          className="cursor-pointer rounded-pill border border-border-strong bg-surface-elevated px-2.5 py-1 text-left font-mono text-[11px] text-text-muted transition-colors duration-200 hover:border-accent-border hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}

              {isLoading ? (
                <div className="flex items-start">
                  <div className="rounded-button border border-border bg-bg/90 px-3.5 py-2.5 font-mono text-xs text-text-subtle">
                    Looking up the answer...
                  </div>
                </div>
              ) : null}

              {error ? (
                <div
                  role="alert"
                  className="rounded-button border border-accent-border bg-bg/90 p-3 text-xs leading-relaxed text-text"
                >
                  <p>{error.message}</p>
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => void sendMessage(error.retryQuery, { appendUser: false })}
                    className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-button border border-border-strong bg-surface-elevated px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-accent transition-colors duration-200 hover:border-accent-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Retry
                  </button>
                </div>
              ) : null}

              {actionFeedback ? (
                <p role="status" className="font-mono text-[11px] text-text-subtle">
                  {actionFeedback}
                </p>
              ) : null}
            </div>

            {/* Quick questions */}
            <div
              className={`shrink-0 border-t border-border bg-bg/50 px-4 ${
                isKeyboardConstrained ? "py-1.5" : "py-2.5"
              }`}
            >
              {!isKeyboardConstrained ? (
                <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-text-subtle">
                  Quick questions
                </p>
              ) : null}
              <div
                className={
                  isKeyboardConstrained
                    ? "flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5"
                    : "flex flex-wrap gap-1.5"
                }
              >
                {QUICK_QUESTIONS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void sendMessage(item.query)}
                    className="shrink-0 cursor-pointer rounded-pill border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-text-muted transition-colors duration-200 hover:border-accent-border hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input form */}
            <form
              onSubmit={handleFormSubmit}
              className={`shrink-0 border-t border-border bg-bg/80 px-4 ${
                isKeyboardConstrained ? "py-2" : "py-3"
              }`}
              noValidate
            >
              <div className="flex items-center gap-2">
                <label htmlFor="ask-saif-input" className="sr-only">
                  Ask a question about {shortName}
                </label>
                <input
                  ref={inputRef}
                  id="ask-saif-input"
                  type="text"
                  value={inputValue}
                  maxLength={MAX_MESSAGE_LENGTH}
                  disabled={isLoading}
                  aria-invalid={Boolean(validationHint)}
                  aria-describedby={
                    validationHint ? "ask-saif-hint ask-saif-count" : "ask-saif-count"
                  }
                  onChange={(event) => {
                    setInputValue(event.target.value);
                    if (validationHint) setValidationHint(null);
                  }}
                  placeholder="Type a question..."
                  autoComplete="off"
                  className="min-w-0 flex-1 rounded-button border border-border-strong bg-surface px-3 py-2 text-sm text-text placeholder:text-text-subtle focus-visible:border-accent-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="shrink-0 cursor-pointer rounded-button bg-accent px-3.5 py-2 text-xs font-medium text-accent-contrast transition-all duration-200 hover:bg-accent-hover hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Send
                </button>
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-2 font-mono text-[10px] text-text-subtle">
                <span
                  id="ask-saif-hint"
                  role="status"
                  aria-live="polite"
                  className="min-w-0 leading-tight text-accent"
                >
                  {validationHint ?? ""}
                </span>
                <span id="ask-saif-count" className="shrink-0 tabular-nums">
                  {inputValue.length}/{MAX_MESSAGE_LENGTH}
                </span>
              </div>
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </>
  );
}
