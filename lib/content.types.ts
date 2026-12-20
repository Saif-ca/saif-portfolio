export type ProjectStatus = "done" | "in-progress";

export interface ContactInfo {
  email: string;
  github: string;
  linkedin: string;
  phone?: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  years: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  years: string;
  location?: string;
  summary: string;
}

export interface LeadershipItem {
  org: string;
  role: string;
  years: string;
  summary: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  status: ProjectStatus;
  year?: string;
  type?: string;
  summary: string;
  problem?: string;
  highlights?: string[];
  tech: string[];
  hardware?: string[];
  links: Record<string, string>;
  myRole?: string;
}

export interface Skills {
  languages?: string[];
  software: string[];
  iot_embedded: string[];
  ai_ml: string[];
  other?: string[];
}

export interface FaqItem {
  intent: string;
  keywords: string[];
  answer: string;
  action?: string;
}

/**
 * Public shape of `content/content.json`.
 * Keys named `_note` and `todo` are intentionally excluded and stripped
 * at load time so they are never displayed on the site.
 */
export interface SiteContent {
  name: string;
  shortName: string;
  tagline: string;
  title: string;
  about: string;
  location: string;
  availability: string;
  contact: ContactInfo;
  resume_url: string;
  education: EducationItem[];
  experience: ExperienceItem[];
  leadership: LeadershipItem[];
  projects: ProjectItem[];
  skills: Skills;
  certifications: string[];
  faq: FaqItem[];
  fallback: string;
}
