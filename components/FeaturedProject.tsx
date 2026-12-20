import type { ProjectItem } from "@/lib/content.types";
import { FadeIn } from "./FadeIn";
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
  const links = Object.entries(featured.links);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-20 border-b border-border py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <FadeIn>
          <SectionLabel>Featured Project</SectionLabel>
          <h2
            id="projects-heading"
            className="mt-3 font-heading text-2xl font-semibold tracking-tight text-text sm:text-3xl"
          >
            Selected Work
          </h2>

          <article className="group relative mt-8 rounded-card border border-border bg-surface p-5 transition-all duration-300 hover:border-accent-border hover:bg-surface-elevated hover:shadow-accent-glow sm:p-8">
            {/* Subtle corner circuit trace */}
            <span
              className="pointer-events-none absolute right-0 top-0 h-8 w-8 rounded-tr-card border-r border-t border-accent/0 transition-colors duration-300 group-hover:border-accent/50"
              aria-hidden="true"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <SkillPill variant="accent">{statusLabel}</SkillPill>
              {featured.year ? (
                <span className="font-mono text-xs text-text-subtle">{featured.year}</span>
              ) : null}
            </div>

            <h3 className="mt-4 font-heading text-xl font-semibold tracking-tight text-text sm:text-2xl">
              {featured.title}
            </h3>

            {featured.type ? (
              <p className="mt-1.5 font-mono text-xs text-text-subtle">{featured.type}</p>
            ) : null}

            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-text-muted sm:text-base">
              {featured.summary}
            </p>

            {featured.myRole ? (
              <div className="mt-6 rounded-button border border-border bg-bg/70 px-4 py-3.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                  My Role
                </p>
                <p className="mt-1 text-sm leading-relaxed text-text">{featured.myRole}</p>
              </div>
            ) : null}

            {featured.problem ? (
              <div className="mt-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                  Problem
                </p>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-text-muted">
                  {featured.problem}
                </p>
              </div>
            ) : null}

            {featured.highlights && featured.highlights.length > 0 ? (
              <div className="mt-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                  Key Highlights
                </p>
                <ul className="mt-2.5 space-y-2">
                  {featured.highlights.map((item) => (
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

            <div className="mt-7 grid grid-cols-1 gap-5 border-t border-border pt-6 md:grid-cols-2">
              {featured.tech.length > 0 ? (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                    Tech Stack
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {featured.tech.map((techItem) => (
                      <SkillPill key={techItem}>{techItem}</SkillPill>
                    ))}
                  </div>
                </div>
              ) : null}

              {featured.hardware && featured.hardware.length > 0 ? (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                    Hardware
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {featured.hardware.map((hwItem) => (
                      <SkillPill key={hwItem}>{hwItem}</SkillPill>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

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
          </article>
        </FadeIn>
      </div>
    </section>
  );
}
