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
  const nonBreakingName = name.replace(/ /g, "\u00A0");

  return (
    <section
      id="hero"
      className="relative scroll-mt-20 overflow-x-clip py-20 sm:py-28 lg:py-36"
    >
      {/* Signal arcs + faint circuit-trace SVG background */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 1200 620"
          preserveAspectRatio="xMaxYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="signal-fade" cx="82%" cy="46%" r="65%">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.14" />
              <stop offset="50%" stopColor="var(--accent)" stopOpacity="0.04" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Very soft radial ambient wash */}
          <rect width="1200" height="620" fill="url(#signal-fade)" />

          {/* Concentric thin signal arcs */}
          <g stroke="var(--accent)" strokeLinecap="round">
            <circle cx="980" cy="270" r="110" strokeWidth="1" strokeOpacity="0.24" />
            <circle
              cx="980"
              cy="270"
              r="185"
              strokeWidth="0.9"
              strokeOpacity="0.19"
              strokeDasharray="160 36 420 28"
            />
            <circle cx="980" cy="270" r="265" strokeWidth="0.9" strokeOpacity="0.15" />
            <circle
              cx="980"
              cy="270"
              r="350"
              strokeWidth="0.85"
              strokeOpacity="0.12"
              strokeDasharray="240 44 540 36"
            />
            <circle cx="980" cy="270" r="440" strokeWidth="0.8" strokeOpacity="0.09" />
            <circle
              cx="980"
              cy="270"
              r="535"
              strokeWidth="0.75"
              strokeOpacity="0.065"
              strokeDasharray="180 60 380 48"
            />
            <circle cx="980" cy="270" r="640" strokeWidth="0.7" strokeOpacity="0.045" />
          </g>

          {/* Signal origin point */}
          <circle cx="980" cy="270" r="4" fill="var(--accent)" fillOpacity="0.4" />
          <circle
            cx="980"
            cy="270"
            r="14"
            stroke="var(--accent)"
            strokeWidth="1"
            strokeOpacity="0.25"
          />

          {/* Faint chamfered circuit-trace lines */}
          <g stroke="var(--accent)" strokeWidth="1" strokeOpacity="0.12">
            <path d="M540 120h150l34 34h120l26 26h110" />
            <path d="M420 455h180l36-36h130l28-28h140" />
            <path d="M720 520h95l24-24h145" />
            <path d="M640 60h110l30 30h90" />
            <path d="M980 284v132l-30 30v90" />
          </g>

          {/* Circuit node dots & vias */}
          <g>
            <circle cx="690" cy="120" r="2.5" fill="var(--accent)" fillOpacity="0.24" />
            <circle
              cx="844"
              cy="154"
              r="3.5"
              fill="var(--bg)"
              stroke="var(--accent)"
              strokeWidth="1"
              strokeOpacity="0.22"
            />
            <circle cx="600" cy="455" r="2.5" fill="var(--accent)" fillOpacity="0.22" />
            <circle
              cx="766"
              cy="419"
              r="3.5"
              fill="var(--bg)"
              stroke="var(--accent)"
              strokeWidth="1"
              strokeOpacity="0.2"
            />
            <circle cx="815" cy="520" r="2.5" fill="var(--accent)" fillOpacity="0.18" />
            <circle cx="750" cy="60" r="2" fill="var(--accent)" fillOpacity="0.18" />
            <circle cx="950" cy="446" r="2.5" fill="var(--accent)" fillOpacity="0.22" />
          </g>
        </svg>

        {/* Left-edge readability gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/75 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
        <FadeIn>
          <SectionLabel>{title}</SectionLabel>

          <h1 className="mt-5 whitespace-nowrap font-heading text-[clamp(1.85rem,6.2vw,5.25rem)] font-semibold leading-[1.03] tracking-tight text-text">
            {nonBreakingName}
          </h1>

          <p className="mt-6 max-w-4xl font-heading text-[clamp(1.15rem,2.4vw,1.9rem)] font-normal leading-[1.35] text-text-muted">
            {tagline}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-text-subtle">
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

          <div className="mt-10">
            <a
              href="#projects"
              className="inline-flex items-center justify-center gap-2 rounded-button bg-accent px-6 py-3 text-sm font-medium text-accent-contrast transition-all duration-200 hover:bg-accent-hover hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              <span>View Featured Project</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
