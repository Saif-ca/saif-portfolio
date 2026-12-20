import { FadeIn } from "./FadeIn";
import { SectionLabel } from "./SectionLabel";

interface HeroProps {
  name: string;
  title: string;
  tagline: string;
  location: string;
  availability: string;
}

export function Hero({ name, title, tagline, location, availability }: HeroProps) {
  return (
    <section
      id="hero"
      className="relative scroll-mt-20 overflow-hidden border-b border-border py-14 sm:py-20 lg:py-24"
    >
      {/* Subtle decorative circuit-line motif */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="circuit-grid"
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 48h32l12-12h28l12 12h12M48 0v20M48 76v20"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1"
            />
            <circle cx="32" cy="48" r="2" fill="var(--accent)" />
            <circle cx="72" cy="36" r="2" fill="var(--accent)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#circuit-grid)" />
      </svg>

      <div className="relative mx-auto w-full max-w-5xl px-5 sm:px-8">
        <FadeIn>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left column: copy & CTAs */}
            <div className="min-w-0 lg:col-span-7">
              <SectionLabel>{title}</SectionLabel>
              <h1 className="mt-4 font-heading text-4xl font-semibold tracking-tight text-text sm:text-5xl lg:text-6xl">
                {name}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-text-muted sm:text-lg">
                {tagline}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-text-subtle">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  {location}
                </span>
                <span aria-hidden="true" className="hidden text-border-strong sm:inline">
                  /
                </span>
                <span>{availability}</span>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="inline-flex items-center justify-center rounded-button bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast transition-all duration-200 hover:bg-accent-hover hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  View Featured Project
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center rounded-button border border-border-strong bg-surface px-5 py-2.5 text-sm font-medium text-text transition-all duration-200 hover:border-accent-border hover:text-accent hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  Contact
                </a>
              </div>
            </div>

            {/* Right column: reserved space for future 3D avatar */}
            <div className="lg:col-span-5">
              <div
                aria-label="Reserved space for future 3D avatar"
                className="relative flex min-h-[220px] w-full flex-col items-center justify-center rounded-card border border-dashed border-border-strong bg-surface/60 px-6 py-10 text-center sm:min-h-[280px] lg:min-h-[340px]"
              >
                {/* Corner circuit accents */}
                <span
                  className="pointer-events-none absolute left-0 top-0 h-5 w-5 rounded-tl-card border-l border-t border-accent/60"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute right-0 top-0 h-5 w-5 rounded-tr-card border-r border-t border-accent/60"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 rounded-bl-card border-b border-l border-accent/60"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 rounded-br-card border-b border-r border-accent/60"
                  aria-hidden="true"
                />

                <div
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent"
                  aria-hidden="true"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
                    <path d="m4 7.5 8 4.5 8-4.5" />
                    <path d="M12 12v9" />
                  </svg>
                </div>
                <p className="mt-4 font-mono text-xs font-medium uppercase tracking-[0.18em] text-accent">
                  3D Avatar Placeholder
                </p>
                <p className="mt-2 max-w-[220px] text-xs leading-relaxed text-text-subtle">
                  Interactive avatar scene will be mounted here in a later step.
                </p>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
