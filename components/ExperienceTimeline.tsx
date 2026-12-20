import type { ExperienceItem } from "@/lib/content.types";
import { FadeIn } from "./FadeIn";
import { SectionLabel } from "./SectionLabel";

export function ExperienceTimeline({ experience }: { experience: ExperienceItem[] }) {
  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="scroll-mt-20 border-b border-border py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <FadeIn>
          <SectionLabel>Experience</SectionLabel>
          <h2
            id="timeline-heading"
            className="mt-3 font-heading text-2xl font-semibold tracking-tight text-text sm:text-3xl"
          >
            Career Timeline
          </h2>

          <ol className="relative mt-8 space-y-6 border-l border-border pl-6 sm:pl-8">
            {experience.map((item) => (
              <li key={`${item.company}-${item.years}`} className="relative min-w-0">
                {/* Timeline node dot */}
                <span
                  className="absolute -left-[29.5px] top-6 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-bg sm:-left-[37.5px]"
                  aria-hidden="true"
                />

                <article className="group rounded-card border border-border bg-surface p-5 transition-all duration-300 hover:border-accent-border hover:bg-surface-elevated hover:shadow-accent-glow sm:p-6">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="font-heading text-lg font-semibold text-text sm:text-xl">
                        {item.role}
                      </h3>
                      <p className="mt-0.5 text-sm font-medium text-text-muted">
                        {item.company}
                        {item.location ? (
                          <span className="text-text-subtle"> · {item.location}</span>
                        ) : null}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-accent">{item.years}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-text-muted">{item.summary}</p>
                </article>
              </li>
            ))}
          </ol>
        </FadeIn>
      </div>
    </section>
  );
}
