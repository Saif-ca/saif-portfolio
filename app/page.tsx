import { AboutSection } from "@/components/AboutSection";
import { ContactSection } from "@/components/ContactSection";
import { ExperienceTimeline } from "@/components/ExperienceTimeline";
import { FeaturedProject } from "@/components/FeaturedProject";
import { Hero } from "@/components/Hero";
import { MotionProvider } from "@/components/MotionProvider";
import { Navbar } from "@/components/Navbar";
import { SkillsSection } from "@/components/SkillsSection";
import { content } from "@/lib/content";

export default function Home() {
  return (
    <MotionProvider>
      <Navbar brand={content.shortName} />

      <main>
        <Hero
          name={content.name}
          title={content.title}
          tagline={content.tagline}
          location={content.location}
          availability={content.availability}
        />

        <FeaturedProject projects={content.projects} />

        <ExperienceTimeline experience={content.experience} />

        <SkillsSection skills={content.skills} />

        <AboutSection
          about={content.about}
          education={content.education}
          leadership={content.leadership}
          certifications={content.certifications}
        />

        <ContactSection
          contact={content.contact}
          location={content.location}
          availability={content.availability}
        />
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-5 sm:px-8">
          <p className="font-mono text-xs text-text-subtle">{content.name}</p>
          <a
            href="#hero"
            className="font-mono text-xs uppercase tracking-[0.16em] text-text-muted transition-colors duration-200 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[var(--radius-sm)]"
          >
            Back to top ↑
          </a>
        </div>
      </footer>
    </MotionProvider>
  );
}
