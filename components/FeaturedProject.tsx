import type { ProjectItem } from "@/lib/content.types";
import { Container } from "./Container";
import { FadeIn } from "./FadeIn";
import { ProjectDetailsToggle } from "./ProjectDetailsToggle";
import { SectionLabel } from "./SectionLabel";
import { SkillPill } from "./SkillPill";

const LINK_LABELS: Record<string, string> = {
  github: "GitHub",
  demo: "Live Demo",
  docs: "Documentation",
  video: "Demo Video",
};

function formatLinkLabel(key: string): string {
  return LINK_LABELS[key.toLowerCase()] ?? key;
}

export function FeaturedProject({ projects }: { projects: ProjectItem[] }) {
  const featured = projects.find((project) => project.slug === "lumos") ?? projects[0];
  if (!featured) return null;

  const statusLabel = featured.status === "done" ? "Completed" : "In Progress";
  const allHighlights = featured.highlights ?? [];
  const primaryHighlights = allHighlights.slice(0, 3);
  const remainingHighlights = allHighlights.slice(3);
  const links = Object.entries(featured.links);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-20 py-20 sm:py-28"
    >
      <Container>
        <FadeIn>
          <SectionLabel>Featured Project</SectionLabel>
          <h2
            id="projects-heading"
            className="mt-3 font-heading text-2xl font-semibold tracking-tight text-text sm:text-3xl lg:text-4xl"
          >
            Selected Work
          </h2>

          <article className="group relative mt-8 w-full rounded-card border border-border bg-surface p-5 transition-all duration-300 hover:border-accent-border hover:bg-surface-elevated hover:shadow-accent-glow sm:p-8 lg:p-10">
            {/* Subtle corner circuit trace */}
            <span
              className="pointer-events-none absolute right-0 top-0 h-10 w-10 rounded-tr-card border-r border-t border-accent/0 transition-colors duration-300 group-hover:border-accent/50"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-10">
              {/* Left column: compact media placeholder */}
              <div className="lg:col-span-5">
                <div
                  role="img"
                  aria-label="Media placeholder for project photos or demo video"
                  className="relative flex h-44 w-full flex-col items-center justify-center rounded-button border border-dashed border-border-strong bg-bg/80 px-6 text-center sm:h-52 lg:h-64"
                >
                  <span
                    className="pointer-events-none absolute left-0 top-0 h-4 w-4 rounded-tl-button border-l border-t border-accent/50"
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute right-0 top-0 h-4 w-4 rounded-tr-button border-r border-t border-accent/50"
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute bottom-0 left-0 h-4 w-4 rounded-bl-button border-b border-l border-accent/50"
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 rounded-br-button border-b border-r border-accent/50"
                    aria-hidden="true"
                  />

                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent"
                    aria-hidden="true"
                  >
                    <svg
                      className="h-4.5 w-4.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="18" height="14" x="3" y="5" rx="2" />
                      <path d="m10 9 5 3-5 3V9Z" />
                    </svg>
                  </div>
                  <p className="mt-3 font-mono text-xs font-medium uppercase tracking-[0.18em] text-accent">
                    Media Placeholder
                  </p>
                  <p className="mt-1.5 text-xs text-text-subtle">
                    Project photos or demo video coming soon
                  </p>
                </div>
              </div>

              {/* Right column: title, summary, role, highlights, details toggle, links */}
              <div className="min-w-0 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2.5">
                  <SkillPill variant="accent">{statusLabel}</SkillPill>
                  {featured.year ? (
                    <span className="font-mono text-xs text-text-subtle">{featured.year}</span>
                  ) : null}
                  {featured.type ? (
                    <>
                      <span aria-hidden="true" className="hidden text-border-strong sm:inline">
                        ·
                      </span>
                      <span className="font-mono text-xs text-text-subtle">{featured.type}</span>
                    </>
                  ) : null}
                </div>

                <h3 className="mt-4 font-heading text-xl font-semibold tracking-tight text-text sm:text-2xl lg:text-3xl">
                  {featured.title}
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-text-muted sm:text-base">
                  {featured.summary}
                </p>

                {featured.myRole ? (
                  <div className="mt-5 rounded-button border border-border bg-bg/70 px-4 py-3 sm:px-5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                      My Role
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-text">
                      {featured.myRole}
                    </p>
                  </div>
                ) : null}

                {primaryHighlights.length > 0 ? (
                  <div className="mt-5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                      Key Highlights
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {primaryHighlights.map((item) => (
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

                <ProjectDetailsToggle
                  idPrefix={featured.slug}
                  problem={featured.problem}
                  remainingHighlights={remainingHighlights}
                  tech={featured.tech}
                  hardware={featured.hardware}
                />

                {links.length > 0 ? (
                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
                    {links.map(([key, href]) => (
                      <a
                        key={key}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-button border border-border-strong bg-surface-elevated px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-text transition-all duration-200 hover:border-accent-border hover:text-accent hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                      >
                        <span>{formatLinkLabel(key)}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </article>
        </FadeIn>
      </Container>
    </section>
  );
}
