interface SkillPillProps {
  children: React.ReactNode;
  variant?: "default" | "accent" | "subtle";
}

const VARIANT_CLASSES: Record<NonNullable<SkillPillProps["variant"]>, string> = {
  default:
    "border-border bg-bg text-text-muted hover:border-accent-border hover:text-text",
  accent: "border-accent-border bg-accent-soft text-accent",
  subtle: "border-border-strong bg-surface-elevated text-text",
};

export function SkillPill({ children, variant = "default" }: SkillPillProps) {
  return (
    <span
      className={`inline-flex items-center rounded-pill border px-3 py-1 font-mono text-xs transition-colors duration-200 ${VARIANT_CLASSES[variant]}`}
    >
      {children}
    </span>
  );
}
