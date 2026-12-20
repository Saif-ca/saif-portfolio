import rawContent from "../content/content.json";
import type { SiteContent } from "./content.types";

const IGNORED_KEYS = new Set(["_note", "todo"]);

function stripIgnoredKeys<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripIgnoredKeys(item)) as T;
  }

  if (value !== null && typeof value === "object") {
    const cleaned: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (IGNORED_KEYS.has(key)) {
        continue;
      }
      cleaned[key] = stripIgnoredKeys(entry);
    }
    return cleaned as T;
  }

  return value;
}

/**
 * Typed portfolio content loaded from `content/content.json`,
 * with `_note` and `todo` keys removed recursively.
 */
export const content: SiteContent = stripIgnoredKeys(rawContent) as SiteContent;

export default content;

export type {
  ContactInfo,
  EducationItem,
  ExperienceItem,
  FaqItem,
  LeadershipItem,
  ProjectItem,
  ProjectStatus,
  SiteContent,
  Skills,
} from "./content.types";
