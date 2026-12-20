import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const IGNORED_KEYS = new Set(["_note", "todo"]);
const VALID_PROJECT_STATUSES = new Set(["done", "in-progress"]);
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const __dirname = dirname(fileURLToPath(import.meta.url));
const contentPath = resolve(__dirname, "..", "content", "content.json");

function stripIgnoredKeys(value) {
  if (Array.isArray(value)) {
    return value.map(stripIgnoredKeys);
  }
  if (value !== null && typeof value === "object") {
    const cleaned = {};
    for (const [key, entry] of Object.entries(value)) {
      if (IGNORED_KEYS.has(key)) {
        continue;
      }
      cleaned[key] = stripIgnoredKeys(entry);
    }
    return cleaned;
  }
  return value;
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isHttpUrl(value) {
  if (!isNonEmptyString(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const errors = [];
const warnings = [];

function checkNonEmptyString(obj, key, path, required = true) {
  const value = obj[key];
  if (value === undefined) {
    if (required) errors.push(`${path}: missing required string`);
    return false;
  }
  if (!isNonEmptyString(value)) {
    errors.push(`${path}: must be a non-empty string`);
    return false;
  }
  return true;
}

function checkStringArray(obj, key, path, { required = true, allowEmpty = false } = {}) {
  const value = obj[key];
  if (value === undefined) {
    if (required) errors.push(`${path}: missing required array`);
    return;
  }
  if (!Array.isArray(value)) {
    errors.push(`${path}: must be an array of strings`);
    return;
  }
  if (!allowEmpty && value.length === 0) {
    errors.push(`${path}: must not be empty`);
    return;
  }
  value.forEach((item, index) => {
    if (!isNonEmptyString(item)) {
      errors.push(`${path}[${index}]: must be a non-empty string`);
    }
  });
}

let raw;
try {
  raw = readFileSync(contentPath, "utf8");
} catch (err) {
  console.error(`Failed to read ${contentPath}: ${err.message}`);
  process.exit(1);
}

let parsed;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  console.error(`Invalid JSON in content/content.json: ${err.message}`);
  process.exit(1);
}

const data = stripIgnoredKeys(parsed);

if (!isPlainObject(data)) {
  console.error("content/content.json: root value must be a JSON object");
  process.exit(1);
}

// Top-level strings
for (const key of [
  "name",
  "shortName",
  "tagline",
  "title",
  "about",
  "location",
  "availability",
  "resume_url",
  "fallback",
]) {
  checkNonEmptyString(data, key, key);
}

if (isNonEmptyString(data.resume_url) && !data.resume_url.startsWith("/")) {
  errors.push('resume_url: expected a root-relative path starting with "/"');
}

// Contact
if (!isPlainObject(data.contact)) {
  errors.push("contact: missing required object");
} else {
  if (checkNonEmptyString(data.contact, "email", "contact.email")) {
    if (!EMAIL_PATTERN.test(data.contact.email.trim())) {
      errors.push("contact.email: does not look like a valid email address");
    }
  }
  for (const key of ["github", "linkedin"]) {
    if (checkNonEmptyString(data.contact, key, `contact.${key}`)) {
      if (!isHttpUrl(data.contact[key])) {
        errors.push(`contact.${key}: must be a valid http/https URL`);
      }
    }
  }
  checkNonEmptyString(data.contact, "phone", "contact.phone", false);
}

// Education
if (!Array.isArray(data.education) || data.education.length === 0) {
  errors.push("education: must be a non-empty array");
} else {
  data.education.forEach((item, i) => {
    const base = `education[${i}]`;
    if (!isPlainObject(item)) {
      errors.push(`${base}: must be an object`);
      return;
    }
    checkNonEmptyString(item, "institution", `${base}.institution`);
    checkNonEmptyString(item, "degree", `${base}.degree`);
    checkNonEmptyString(item, "years", `${base}.years`);
  });
}

// Experience
if (!Array.isArray(data.experience) || data.experience.length === 0) {
  errors.push("experience: must be a non-empty array");
} else {
  data.experience.forEach((item, i) => {
    const base = `experience[${i}]`;
    if (!isPlainObject(item)) {
      errors.push(`${base}: must be an object`);
      return;
    }
    checkNonEmptyString(item, "company", `${base}.company`);
    checkNonEmptyString(item, "role", `${base}.role`);
    checkNonEmptyString(item, "years", `${base}.years`);
    checkNonEmptyString(item, "summary", `${base}.summary`);
    checkNonEmptyString(item, "location", `${base}.location`, false);
  });
}

// Leadership
if (data.leadership !== undefined) {
  if (!Array.isArray(data.leadership)) {
    errors.push("leadership: must be an array");
  } else {
    data.leadership.forEach((item, i) => {
      const base = `leadership[${i}]`;
      if (!isPlainObject(item)) {
        errors.push(`${base}: must be an object`);
        return;
      }
      checkNonEmptyString(item, "org", `${base}.org`);
      checkNonEmptyString(item, "role", `${base}.role`);
      checkNonEmptyString(item, "years", `${base}.years`);
      checkNonEmptyString(item, "summary", `${base}.summary`);
    });
  }
}

// Projects
const projectSlugs = new Set();
if (!Array.isArray(data.projects) || data.projects.length === 0) {
  errors.push("projects: must be a non-empty array");
} else {
  data.projects.forEach((item, i) => {
    const base = `projects[${i}]`;
    if (!isPlainObject(item)) {
      errors.push(`${base}: must be an object`);
      return;
    }
    if (checkNonEmptyString(item, "slug", `${base}.slug`)) {
      if (!SLUG_PATTERN.test(item.slug)) {
        errors.push(`${base}.slug: must be lowercase letters, numbers, and hyphens`);
      } else if (projectSlugs.has(item.slug)) {
        errors.push(`${base}.slug: duplicate slug "${item.slug}"`);
      } else {
        projectSlugs.add(item.slug);
      }
    }
    checkNonEmptyString(item, "title", `${base}.title`);
    checkNonEmptyString(item, "summary", `${base}.summary`);
    if (!VALID_PROJECT_STATUSES.has(item.status)) {
      errors.push(`${base}.status: must be "done" or "in-progress"`);
    }
    checkStringArray(item, "tech", `${base}.tech`);

    checkNonEmptyString(item, "year", `${base}.year`, false);
    checkNonEmptyString(item, "type", `${base}.type`, false);
    checkNonEmptyString(item, "problem", `${base}.problem`, false);
    checkNonEmptyString(item, "myRole", `${base}.myRole`, false);
    checkStringArray(item, "highlights", `${base}.highlights`, {
      required: false,
      allowEmpty: true,
    });
    checkStringArray(item, "hardware", `${base}.hardware`, {
      required: false,
      allowEmpty: true,
    });

    if (!isPlainObject(item.links)) {
      errors.push(`${base}.links: missing required object`);
    } else {
      for (const [linkKey, linkUrl] of Object.entries(item.links)) {
        if (!isHttpUrl(linkUrl)) {
          errors.push(`${base}.links.${linkKey}: must be a valid http/https URL`);
        }
      }
    }
  });

  if (!projectSlugs.has("lumos")) {
    warnings.push('projects: expected project with slug "lumos"');
  }
}

// Skills
if (!isPlainObject(data.skills)) {
  errors.push("skills: missing required object");
} else {
  for (const key of ["software", "iot_embedded", "ai_ml"]) {
    checkStringArray(data.skills, key, `skills.${key}`);
  }
  for (const key of ["languages", "other"]) {
    checkStringArray(data.skills, key, `skills.${key}`, { required: false });
  }
}

// Certifications
checkStringArray(data, "certifications", "certifications", {
  required: false,
  allowEmpty: true,
});

// FAQ
const faqIntents = new Set();
if (!Array.isArray(data.faq) || data.faq.length === 0) {
  errors.push("faq: must be a non-empty array");
} else {
  data.faq.forEach((item, i) => {
    const base = `faq[${i}]`;
    if (!isPlainObject(item)) {
      errors.push(`${base}: must be an object`);
      return;
    }
    if (checkNonEmptyString(item, "intent", `${base}.intent`)) {
      if (faqIntents.has(item.intent)) {
        errors.push(`${base}.intent: duplicate intent "${item.intent}"`);
      } else {
        faqIntents.add(item.intent);
      }
    }
    checkStringArray(item, "keywords", `${base}.keywords`);
    checkNonEmptyString(item, "answer", `${base}.answer`);

    if (item.action !== undefined) {
      if (!isNonEmptyString(item.action)) {
        errors.push(`${base}.action: must be a non-empty string`);
      } else if (item.action === "download_resume") {
        // valid action
      } else if (item.action.startsWith("scroll:")) {
        const targetSection = item.action.slice("scroll:".length).trim();
        if (!targetSection) {
          errors.push(`${base}.action: scroll action must include a section name`);
        }
      } else if (item.action.startsWith("show_project:")) {
        const targetSlug = item.action.slice("show_project:".length);
        if (!projectSlugs.has(targetSlug)) {
          errors.push(
            `${base}.action: references unknown project slug "${targetSlug}"`
          );
        }
      } else {
        errors.push(
          `${base}.action: unrecognized action "${item.action}" (expected download_resume, scroll:<section>, or show_project:<slug>)`
        );
      }
    }
  });
}

if (warnings.length > 0) {
  console.warn(`Warnings (${warnings.length}):`);
  for (const warning of warnings) {
    console.warn(`  - ${warning}`);
  }
}

if (errors.length > 0) {
  console.error(`Content validation failed (${errors.length} problem${errors.length === 1 ? "" : "s"}):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(
  `content/content.json is valid (${data.education.length} education, ${data.experience.length} experience, ${data.projects.length} project${data.projects.length === 1 ? "" : "s"}, ${data.faq.length} FAQ items).`
);
