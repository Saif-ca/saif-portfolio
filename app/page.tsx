import { AboutSection } from "@/components/AboutSection";
import { AskSaifChat } from "@/components/chat/AskSaifChat";
import { ContactSection } from "@/components/ContactSection";
import { ExperienceTimeline } from "@/components/ExperienceTimeline";
import { FeaturedProject } from "@/components/FeaturedProject";
import { Hero } from "@/components/Hero";
import { MotionProvider } from "@/components/MotionProvider";
import { Navbar } from "@/components/Navbar";
import { SectionDivider } from "@/components/SectionDivider";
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

        <SectionDivider variant="right" />

        <FeaturedProject projects={content.projects} />

        <SectionDivider variant="left" />

        <ExperienceTimeline experience={content.experience} />

        <SectionDivider variant="center" />

        <SkillsSection skills={content.skills} />

        <SectionDivider variant="right" />

        <AboutSection
          about={content.about}
          education={content.education}
          leadership={content.leadership}
          certifications={content.certifications}
        />

        <SectionDivider variant="left" />

        <ContactSection
          contact={content.contact}
          location={content.location}
          availability={content.availability}
        />
      </main>

      <footer className="border-t border-border pb-24 pt-8 sm:pb-20">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8 lg:pr-44 xl:pr-40 2xl:pr-8">
          <p className="font-mono text-xs text-text-subtle">{content.name}</p>
          <a
            href="#hero"
            className="rounded-[var(--radius-sm)] font-mono text-xs uppercase tracking-[0.16em] text-text-muted transition-colors duration-200 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Back to top ↑
          </a>
        </div>
      </footer>

      <AskSaifChat shortName={content.shortName} resumeUrl={content.resume_url} />
    </MotionProvider>
  );
}
