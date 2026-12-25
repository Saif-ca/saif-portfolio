import type { EducationItem, LeadershipItem } from "@/lib/content.types";
import { Container } from "./Container";
import { FadeIn } from "./FadeIn";
import { SectionLabel } from "./SectionLabel";
import { SkillPill } from "./SkillPill";

interface AboutSectionProps {
  about: string;
  education: EducationItem[];
  leadership: LeadershipItem[];
  certifications: string[];
}

export function AboutSection({
  about,
  education,
  leadership,
  certifications,
}: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-20 py-16 sm:py-24 lg:py-28"
    >
      <Container>
        <FadeIn>
          <SectionLabel>About</SectionLabel>
          <h2
            id="about-heading"
            className="mt-3 font-heading text-2xl font-semibold tracking-tight text-text sm:text-3xl lg:text-4xl"
          >
            Background
          </h2>

          <p className="mt-5 w-full text-base leading-relaxed text-text-muted sm:text-lg">
            {about}
          </p>

          <div className="mt-8 grid w-full grid-cols-1 gap-5 md:grid-cols-2">
            {education.length > 0 ? (
              <div className="rounded-card border border-border bg-surface p-5 sm:p-6">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-accent">
                  Education
                </p>
                <ul className="mt-4 space-y-4">
                  {education.map((edu) => (
                    <li
                      key={`${edu.institution}-${edu.years}`}
                      className="border-b border-border pb-4 last:border-b-0 last:pb-0"
                    >
                      <p className="font-heading text-base font-semibold text-text">
                        {edu.degree}
                      </p>
                      <p className="mt-0.5 text-sm text-text-muted">{edu.institution}</p>
                      <p className="mt-1 font-mono text-xs text-text-subtle">{edu.years}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {leadership.length > 0 ? (
              <div className="rounded-card border border-border bg-surface p-5 sm:p-6">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-accent">
                  Leadership
                </p>
                <ul className="mt-4 space-y-4">
                  {leadership.map((item) => (
                    <li
                      key={`${item.org}-${item.years}`}
                      className="border-b border-border pb-4 last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-heading text-base font-semibold text-text">
                          {item.role}
                        </p>
                        <span className="font-mono text-xs text-text-subtle">{item.years}</span>
                      </div>
                      <p className="mt-0.5 text-sm text-text-muted">{item.org}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-text-subtle">
                        {item.summary}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {certifications.length > 0 ? (
            <div className="mt-5 rounded-card border border-border bg-surface p-5 sm:p-6">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-accent">
                Certifications
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                {certifications.map((cert) => (
                  <SkillPill key={cert} variant="subtle">
                    {cert}
                  </SkillPill>
                ))}
              </div>
            </div>
          ) : null}
        </FadeIn>
      </Container>
    </section>
  );
}
