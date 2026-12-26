export type AllowedAction =
  | { kind: "download_resume"; label: string }
  | { kind: "show_project"; slug: "lumos"; targetId: "projects"; label: string }
  | { kind: "scroll"; targetId: "projects" | "timeline" | "contact"; label: string };

const ALLOWLIST_MAP = new Map<string, AllowedAction>([
  ["download_resume", { kind: "download_resume", label: "Download Resume" }],
  [
    "show_project:lumos",
    {
      kind: "show_project",
      slug: "lumos",
      targetId: "projects",
      label: "View LUMOS Details",
    },
  ],
  ["scroll:projects", { kind: "scroll", targetId: "projects", label: "Go to Projects" }],
  ["scroll:timeline", { kind: "scroll", targetId: "timeline", label: "Go to Experience" }],
  ["scroll:contact", { kind: "scroll", targetId: "contact", label: "Go to Contact" }],
]);

/**
 * Strictly parses an action string returned by `/api/chat` against the
 * approved allowlist. Unknown actions and arbitrary URLs return `null`.
 */
export function parseAllowedAction(action: unknown): AllowedAction | null {
  if (typeof action !== "string") return null;
  const trimmed = action.trim();
  return ALLOWLIST_MAP.get(trimmed) ?? null;
}

/**
 * Ensures a configured resume path is a safe same-origin root-relative path.
 */
export function isSafeResumePath(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.includes("\\");
}
