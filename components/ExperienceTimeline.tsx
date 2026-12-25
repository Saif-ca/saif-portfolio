import type { ExperienceItem } from "@/lib/content.types";
import { Container } from "./Container";
import { FadeIn } from "./FadeIn";
import { SectionLabel } from "./SectionLabel";

export function ExperienceTimeline({ experience }: { experience: ExperienceItem[] }) {
  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="scroll-mt-20 py-14 sm:py-20"
    >
      <Container>
        <FadeIn>
          <SectionLabel>Experience</SectionLabel>
          <h2
            id="timeline-heading"
            className="mt-3 font-heading text-2xl font-semibold tracking-tight text-text sm:text-3xl lg:text-4xl"
          >
            Career Timeline
          </h2>

          <ol className="mt-8 w-full">
            {experience.map((item, index) => {
              const isLast = index === experience.length - 1;

              return (
                <li
                  key={`${item.company}-${item.years}`}
                  className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-4 md:grid-cols-[190px_28px_minmax(0,1fr)] md:gap-x-6"
                >
                  {/* Desktop left column: date & optional location */}
                  <div className="hidden pt-5 text-right md:block">
                    <p className="font-mono text-xs font-medium text-accent">{item.years}</p>
                    {item.location ? (
                      <p className="mt-1 font-mono text-[11px] text-text-subtle">
                        {item.location}
                      </p>
                    ) : null}
                  </div>

                  {/* Spine + node dot */}
                  <div className="relative flex justify-center" aria-hidden="true">
                    <span
                      className={`absolute top-0 w-px bg-border ${
                        isLast ? "h-7" : "bottom-0"
                      }`}
                    />
                    <span className="relative mt-[23px] h-2.5 w-2.5 shrink-0 rounded-full bg-accent ring-4 ring-bg" />
                  </div>

                  {/* Card column */}
                  <div className={`min-w-0 ${isLast ? "" : "pb-5 md:pb-6"}`}>
                    <article className="group w-full rounded-card border border-border bg-surface p-5 transition-all duration-300 hover:border-accent-border hover:bg-surface-elevated hover:shadow-accent-glow sm:p-6">
                      {/* Mobile-only date row */}
                      <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 md:hidden">
                        <span className="font-mono text-xs font-medium text-accent">
                          {item.years}
                        </span>
                        {item.location ? (
                          <span className="font-mono text-[11px] text-text-subtle">
                            · {item.location}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="font-heading text-lg font-semibold text-text sm:text-xl">
                        {item.role}
                      </h3>
                      <p className="mt-0.5 text-sm font-medium text-text-muted">
                        {item.company}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
                        {item.summary}
                      </p>
                    </article>
                  </div>
                </li>
              );
            })}
          </ol>
        </FadeIn>
      </Container>
    </section>
  );
}
