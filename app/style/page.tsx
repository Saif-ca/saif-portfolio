import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Style Foundation",
  description: "Preview of colour, typography, pill, button, and card tokens.",
};

const COLOR_TOKENS = [
  { name: "bg", cssVar: "--bg", value: "#090b0f", swatchClass: "bg-bg", role: "Page background" },
  { name: "surface", cssVar: "--surface", value: "#10141c", swatchClass: "bg-surface", role: "Card surface" },
  {
    name: "surface-elevated",
    cssVar: "--surface-elevated",
    value: "#161c27",
    swatchClass: "bg-surface-elevated",
    role: "Hover / elevated surface",
  },
  { name: "border", cssVar: "--border", value: "#1f2735", swatchClass: "bg-border", role: "Hairline border" },
  {
    name: "border-strong",
    cssVar: "--border-strong",
    value: "#2d384c",
    swatchClass: "bg-border-strong",
    role: "Emphasized border",
  },
  { name: "text", cssVar: "--text", value: "#f1f5f9", swatchClass: "bg-text", role: "Primary text" },
  {
    name: "text-muted",
    cssVar: "--text-muted",
    value: "#94a3b8",
    swatchClass: "bg-text-muted",
    role: "Secondary body text",
  },
  {
    name: "text-subtle",
    cssVar: "--text-subtle",
    value: "#7f8ea3",
    swatchClass: "bg-text-subtle",
    role: "Captions / metadata",
  },
  { name: "accent", cssVar: "--accent", value: "#22d3ee", swatchClass: "bg-accent", role: "Single accent colour" },
  {
    name: "accent-hover",
    cssVar: "--accent-hover",
    value: "#38e1f7",
    swatchClass: "bg-accent-hover",
    role: "Accent hover state",
  },
  {
    name: "accent-soft",
    cssVar: "--accent-soft",
    value: "rgba(34, 211, 238, 0.12)",
    swatchClass: "bg-accent-soft",
    role: "Soft accent tint",
  },
  {
    name: "accent-border",
    cssVar: "--accent-border",
    value: "rgba(34, 211, 238, 0.35)",
    swatchClass: "bg-accent-border",
    role: "Accent border hairline",
  },
  {
    name: "accent-glow",
    cssVar: "--accent-glow",
    value: "rgba(34, 211, 238, 0.22)",
    swatchClass: "bg-accent-glow",
    role: "Soft hover glow",
  },
  {
    name: "accent-contrast",
    cssVar: "--accent-contrast",
    value: "#041016",
    swatchClass: "bg-accent-contrast",
    role: "Ink on solid accent",
  },
] as const;

const SAMPLE_PILLS = [
  "Software",
  "Embedded Systems",
  "Microcontrollers",
  "REST APIs",
  "Real-time Sync",
  "UI Systems",
];

const RADIUS_TOKENS = [
  { name: "radius-sm", cssVar: "--radius-sm", value: "0.375rem", cls: "rounded-[var(--radius-sm)]" },
  { name: "radius-md / button", cssVar: "--radius-md", value: "0.625rem", cls: "rounded-button" },
  { name: "radius-lg / card", cssVar: "--radius-lg", value: "0.875rem", cls: "rounded-card" },
  { name: "radius-full / pill", cssVar: "--radius-full", value: "9999px", cls: "rounded-pill" },
] as const;

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent">
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
      {children}
    </p>
  );
}

export default function StylePreviewPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
      {/* Header */}
      <header className="border-b border-border pb-10">
        <SectionLabel>Style Foundation</SectionLabel>
        <h1 className="mt-4 font-heading text-3xl font-semibold tracking-tight text-text sm:text-5xl">
          Design Tokens &amp; UI Preview
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-muted sm:text-lg">
          Reference sheet for colours, typography, uppercase section labels, buttons, thin-bordered
          pills, and hover-glow cards. Responsive from 360 px mobile through desktop.
        </p>
      </header>

      <div className="mt-14 space-y-16 sm:space-y-20">
        {/* Colour Tokens */}
        <section aria-labelledby="colors-heading">
          <SectionLabel>Colour Tokens</SectionLabel>
          <h2 id="colors-heading" className="mt-3 font-heading text-2xl font-semibold text-text sm:text-3xl">
            Palette Swatches
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-text-muted sm:text-base">
            Dark slate neutrals paired with one accent colour defined via CSS custom properties in{" "}
            <code className="rounded-[var(--radius-sm)] border border-border bg-surface px-1.5 py-0.5 font-mono text-xs text-accent">
              app/globals.css
            </code>
            .
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COLOR_TOKENS.map((token) => (
              <div
                key={token.name}
                className="flex items-center gap-4 rounded-card border border-border bg-surface p-3.5"
              >
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-border-strong bg-bg">
                  <div className={`h-full w-full ${token.swatchClass}`} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm font-medium text-text">{token.name}</p>
                  <p className="truncate font-mono text-xs text-accent">{token.cssVar}</p>
                  <p className="truncate font-mono text-[11px] text-text-subtle">{token.value}</p>
                  <p className="mt-0.5 text-xs text-text-muted">{token.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section aria-labelledby="type-heading" className="border-t border-border pt-14">
          <SectionLabel>Typography</SectionLabel>
          <h2 id="type-heading" className="mt-3 font-heading text-2xl font-semibold text-text sm:text-3xl">
            Type Scale &amp; Families
          </h2>

          <div className="mt-6 space-y-6 rounded-card border border-border bg-surface p-5 sm:p-8">
            <div className="space-y-4 border-b border-border pb-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                  H1 · Space Grotesk · Semibold
                </p>
                <p className="mt-1 font-heading text-3xl font-semibold tracking-tight text-text sm:text-5xl">
                  Systems built from circuit to screen.
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                  H2 · Space Grotesk · Semibold
                </p>
                <p className="mt-1 font-heading text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                  Selected Projects
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                  H3 · Space Grotesk · Medium
                </p>
                <p className="mt-1 font-heading text-xl font-medium text-text sm:text-2xl">
                  Hardware &amp; Software Architecture
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                  H4 · Space Grotesk · Medium
                </p>
                <p className="mt-1 font-heading text-base font-medium text-text sm:text-lg">
                  Component Subsection Title
                </p>
              </div>
            </div>

            <div className="space-y-4 border-b border-border pb-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                Body · Inter
              </p>
              <p className="max-w-2xl text-base leading-relaxed text-text sm:text-lg">
                Primary body text uses Inter at a comfortable line height so longer case studies
                stay easy to scan on both small mobile screens and wide desktop monitors.
              </p>
              <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
                Secondary copy uses the muted foreground token for supporting descriptions, project
                summaries, and timeline details without competing with headings.
              </p>
              <p className="max-w-2xl text-xs leading-relaxed text-text-subtle sm:text-sm">
                Subtle caption text handles metadata, timestamps, and helper notes with readable
                contrast against dark surfaces.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                Labels &amp; Mono · JetBrains Mono
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <SectionLabel>Section Label</SectionLabel>
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-text-subtle">
                  2025 · Status · Ready
                </span>
                <code className="rounded-[var(--radius-sm)] border border-border bg-bg px-2 py-1 font-mono text-xs text-accent">
                  font-mono · JetBrains Mono
                </code>
              </div>
            </div>
          </div>
        </section>

        {/* Buttons */}
        <section aria-labelledby="buttons-heading" className="border-t border-border pt-14">
          <SectionLabel>Controls</SectionLabel>
          <h2 id="buttons-heading" className="mt-3 font-heading text-2xl font-semibold text-text sm:text-3xl">
            Buttons
          </h2>

          <div className="mt-6 space-y-6 rounded-card border border-border bg-surface p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="cursor-pointer rounded-button bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast transition-all duration-200 hover:bg-accent-hover hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                Primary Action
              </button>
              <button
                type="button"
                className="cursor-pointer rounded-button border border-border-strong bg-surface-elevated px-5 py-2.5 text-sm font-medium text-text transition-all duration-200 hover:border-accent-border hover:text-accent hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                Secondary
              </button>
              <button
                type="button"
                className="cursor-pointer rounded-button px-5 py-2.5 text-sm font-medium text-text-muted transition-colors duration-200 hover:bg-surface-elevated hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                Ghost
              </button>
              <button
                type="button"
                disabled
                className="cursor-not-allowed rounded-button border border-border bg-bg px-5 py-2.5 text-sm font-medium text-text-subtle opacity-60"
              >
                Disabled
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <button
                type="button"
                className="cursor-pointer rounded-button bg-accent px-3.5 py-1.5 text-xs font-medium text-accent-contrast transition-all duration-200 hover:bg-accent-hover hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                Compact Primary
              </button>
              <button
                type="button"
                className="cursor-pointer rounded-button border border-accent-border bg-accent-soft px-3.5 py-1.5 text-xs font-medium text-accent transition-colors duration-200 hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                Accent Outline
              </button>
            </div>
          </div>
        </section>

        {/* Skill Pills */}
        <section aria-labelledby="pills-heading" className="border-t border-border pt-14">
          <SectionLabel>Tags &amp; Taxonomy</SectionLabel>
          <h2 id="pills-heading" className="mt-3 font-heading text-2xl font-semibold text-text sm:text-3xl">
            Thin-Bordered Skill Pills
          </h2>

          <div className="mt-6 space-y-5 rounded-card border border-border bg-surface p-5 sm:p-8">
            <div className="flex flex-wrap gap-2.5">
              {SAMPLE_PILLS.map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center rounded-pill border border-border bg-bg px-3 py-1 font-mono text-xs text-text-muted transition-colors duration-200 hover:border-accent-border hover:text-text"
                >
                  {label}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5 border-t border-border pt-5">
              <span className="inline-flex items-center gap-1.5 rounded-pill border border-accent-border bg-accent-soft px-3 py-1 font-mono text-xs text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Active / Highlighted
              </span>
              <span className="inline-flex items-center rounded-pill border border-border-strong bg-surface-elevated px-3 py-1 font-mono text-xs text-text">
                Emphasized Border
              </span>
            </div>
          </div>
        </section>

        {/* Card with soft accent hover glow */}
        <section aria-labelledby="cards-heading" className="border-t border-border pt-14">
          <SectionLabel>Surfaces</SectionLabel>
          <h2 id="cards-heading" className="mt-3 font-heading text-2xl font-semibold text-text sm:text-3xl">
            Card With Soft Accent Hover Glow
          </h2>
          <p className="mt-2 text-sm text-text-muted">
            Hover or focus the card below to preview the border transition and soft ambient glow.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <article className="group relative rounded-card border border-border bg-surface p-6 transition-all duration-300 hover:border-accent-border hover:bg-surface-elevated hover:shadow-accent-glow">
              {/* Subtle corner circuit trace */}
              <span
                className="pointer-events-none absolute right-0 top-0 h-8 w-8 rounded-tr-card border-r border-t border-accent/0 transition-colors duration-300 group-hover:border-accent/50"
                aria-hidden="true"
              />
              <SectionLabel>Case Study</SectionLabel>
              <h3 className="mt-3 font-heading text-xl font-semibold text-text">
                Sample Feature Card
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                Cards keep a quiet hairline border at rest and respond on hover with a slightly
                lifted surface, an accent-tinted border, and a soft diffused glow.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-pill border border-border bg-bg px-2.5 py-0.5 font-mono text-[11px] text-text-muted">
                  Module A
                </span>
                <span className="rounded-pill border border-border bg-bg px-2.5 py-0.5 font-mono text-[11px] text-text-muted">
                  Module B
                </span>
                <span className="rounded-pill border border-accent-border bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] text-accent">
                  Status: Ready
                </span>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                <span className="font-mono text-xs text-text-subtle">01 · Preview</span>
                <button
                  type="button"
                  className="cursor-pointer font-mono text-xs uppercase tracking-[0.16em] text-accent transition-colors duration-200 hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  Inspect →
                </button>
              </div>
            </article>

            <div className="rounded-card border border-border bg-surface p-6">
              <SectionLabel>Shape &amp; Radius</SectionLabel>
              <h3 className="mt-3 font-heading text-xl font-semibold text-text">Radius Scale</h3>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {RADIUS_TOKENS.map((item) => (
                  <div
                    key={item.name}
                    className={`border border-border-strong bg-bg px-3 py-3 text-center ${item.cls}`}
                  >
                    <p className="font-mono text-xs text-text">{item.name}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-text-subtle">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
