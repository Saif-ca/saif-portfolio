"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SkillPill } from "./SkillPill";

export const SHOW_PROJECT_EVENT = "portfolio:show-project";

interface ProjectDetailsToggleProps {
  idPrefix: string;
  problem?: string;
  remainingHighlights: string[];
  tech: string[];
  hardware?: string[];
}

export function ProjectDetailsToggle({
  idPrefix,
  problem,
  remainingHighlights,
  tech,
  hardware,
}: ProjectDetailsToggleProps) {
  const [expanded, setExpanded] = useState(false);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const focusTimerRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const panelId = `${idPrefix}-details`;

  useEffect(() => {
    const handleShowProject = (event: Event) => {
      const customEvent = event as CustomEvent<{ slug?: string }>;
      if (customEvent.detail?.slug !== idPrefix) return;
      setExpanded(true);

      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }

      // Single scroll + focus target after layout updates so the toggle and
      // expanded details remain visible below the sticky header on mobile & desktop.
      focusTimerRef.current = window.setTimeout(() => {
        focusTimerRef.current = null;
        const target = toggleRef.current;
        if (!target) return;
        target.scrollIntoView({
          behavior: shouldReduceMotion ? "auto" : "smooth",
          block: "start",
        });
        target.focus({ preventScroll: true });
      }, 60);
    };

    window.addEventListener(SHOW_PROJECT_EVENT, handleShowProject);
    return () => {
      window.removeEventListener(SHOW_PROJECT_EVENT, handleShowProject);
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
    };
  }, [idPrefix, shouldReduceMotion]);

  const hasDetails =
    Boolean(problem) ||
    remainingHighlights.length > 0 ||
    tech.length > 0 ||
    Boolean(hardware && hardware.length > 0);

  if (!hasDetails) return null;

  return (
    <div className="mt-6">
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-controls={panelId}
        className="inline-flex scroll-mt-24 cursor-pointer items-center gap-2 rounded-button border border-border-strong bg-surface-elevated px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-text transition-all duration-200 hover:border-accent-border hover:text-accent hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        <span>{expanded ? "Hide details" : "Show details"}</span>
        <svg
          className={`h-3.5 w-3.5 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            id={panelId}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-6 space-y-6 border-t border-border pt-6">
              {problem ? (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                    Problem
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-muted sm:text-base">
                    {problem}
                  </p>
                </div>
              ) : null}

              {remainingHighlights.length > 0 ? (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                    More Highlights
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {remainingHighlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-text-muted"
                      >
                        <span
                          className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {(tech.length > 0 || (hardware && hardware.length > 0)) ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {tech.length > 0 ? (
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                        Tech Stack
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {tech.map((techItem) => (
                          <SkillPill key={techItem}>{techItem}</SkillPill>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {hardware && hardware.length > 0 ? (
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                        Hardware
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {hardware.map((hwItem) => (
                          <SkillPill key={hwItem}>{hwItem}</SkillPill>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
