import type { ContactInfo } from "@/lib/content.types";
import { Container } from "./Container";
import { FadeIn } from "./FadeIn";
import { SectionLabel } from "./SectionLabel";

interface ContactSectionProps {
  contact: ContactInfo;
  location: string;
  availability: string;
}

export function ContactSection({ contact, location, availability }: ContactSectionProps) {
  const phoneHref = contact.phone ? `tel:${contact.phone.replace(/\s+/g, "")}` : null;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 py-20 sm:py-28 lg:py-32"
    >
      <Container>
        <FadeIn>
          <div className="w-full rounded-card border border-border bg-surface p-6 transition-all duration-300 hover:border-accent-border hover:shadow-accent-glow sm:p-10">
            <SectionLabel>Contact</SectionLabel>
            <h2
              id="contact-heading"
              className="mt-3 font-heading text-2xl font-semibold tracking-tight text-text sm:text-3xl lg:text-4xl"
            >
              Get in Touch
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
              {availability}
            </p>
            <p className="mt-1.5 font-mono text-xs text-text-subtle">{location}</p>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a
                href={`mailto:${contact.email}`}
                className="flex min-w-0 flex-col rounded-button border border-accent-border bg-accent-soft px-4 py-3.5 transition-all duration-200 hover:bg-accent/20 hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                  Email
                </span>
                <span className="mt-1 truncate text-sm font-medium text-text">
                  {contact.email}
                </span>
              </a>

              {contact.phone && phoneHref ? (
                <a
                  href={phoneHref}
                  className="flex min-w-0 flex-col rounded-button border border-border-strong bg-surface-elevated px-4 py-3.5 transition-all duration-200 hover:border-accent-border hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                    Phone
                  </span>
                  <span className="mt-1 truncate text-sm font-medium text-text">
                    {contact.phone}
                  </span>
                </a>
              ) : null}

              <a
                href={contact.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 flex-col rounded-button border border-border-strong bg-surface-elevated px-4 py-3.5 transition-all duration-200 hover:border-accent-border hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                  GitHub ↗
                </span>
                <span className="mt-1 truncate text-sm font-medium text-text">
                  {contact.github.replace(/^https?:\/\/(www\.)?/, "")}
                </span>
              </a>

              <a
                href={contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 flex-col rounded-button border border-border-strong bg-surface-elevated px-4 py-3.5 transition-all duration-200 hover:border-accent-border hover:shadow-accent-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-subtle">
                  LinkedIn ↗
                </span>
                <span className="mt-1 truncate text-sm font-medium text-text">
                  {contact.linkedin.replace(/^https?:\/\/(www\.)?/, "")}
                </span>
              </a>
            </div>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
