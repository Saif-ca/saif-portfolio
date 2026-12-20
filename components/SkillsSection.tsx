import type { Skills } from "@/lib/content.types";
import { FadeIn } from "./FadeIn";
import { SectionLabel } from "./SectionLabel";
import { SkillPill } from "./SkillPill";

const CATEGORY_LABELS: Record<string, string> = {
  languages: "Languages",
  software: "Software",
  iot_embedded: "IoT & Embedded",
  ai_ml: "AI & ML",
  other: "Other",
};

function formatCategoryLabel(key: string): string {
  return CATEGORY_LABELS[key] ?? key.replaceAll("_", " ");
}

export function SkillsSection({ skills }: { skills: Skills }) {
  const categories = Object.entries(skills).filter(
    (entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].length > 0
  );

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-20 border-b border-border py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <FadeIn>
          <SectionLabel>Skills</SectionLabel>
          <h2
            id="skills-heading"
            className="mt-3 font-heading text-2xl font-semibold tracking-tight text-text sm:text-3xl"
          >
            Capabilities &amp; Tools
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {categories.map(([key, items]) => (
              <div
                key={key}
                className="rounded-card border border-border bg-surface p-5 transition-all duration-300 hover:border-accent-border hover:bg-surface-elevated hover:shadow-accent-glow"
              >
                <h3 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-accent">
                  {formatCategoryLabel(key)}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <SkillPill key={skill}>{skill}</SkillPill>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
