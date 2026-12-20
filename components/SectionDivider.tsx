interface SectionDividerProps {
  variant?: "center" | "left" | "right";
}

export function SectionDivider({ variant = "center" }: SectionDividerProps) {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-5 sm:px-8"
      aria-hidden="true"
    >
      <div className="relative flex h-6 items-center">
        {/* Base hairline */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-border-strong to-transparent" />

        {/* Subtle circuit-trace node motif */}
        <svg
          className={`pointer-events-none absolute h-6 w-28 text-accent/45 ${
            variant === "left"
              ? "left-4 sm:left-8"
              : variant === "right"
                ? "right-4 sm:right-8"
                : "left-1/2 -translate-x-1/2"
          }`}
          viewBox="0 0 112 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 12h30l6-5h40l6 5h30"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.65"
          />
          <circle cx="30" cy="12" r="2" fill="var(--bg)" stroke="currentColor" strokeWidth="1" />
          <circle cx="56" cy="7" r="2" fill="currentColor" fillOpacity="0.7" />
          <circle cx="82" cy="12" r="2" fill="var(--bg)" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>
    </div>
  );
}
