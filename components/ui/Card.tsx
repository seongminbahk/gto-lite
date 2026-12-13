import type { ReactNode } from "react";

/** Shared page title typography across reading pages (/ranges, /flops, /learn). */
export const PAGE_HEADING = "text-2xl font-bold tracking-tight text-ink";

interface CardProps {
  as?: "section" | "div" | "article";
  id?: string;
  className?: string;
  children: ReactNode;
}

/** Standard Toss-style surface card used across reading pages. */
export function Card({ as = "section", id, className = "", children }: CardProps) {
  const Tag = as;
  return (
    <Tag id={id} className={`rounded-xl bg-surface p-4 sm:p-5 ${className}`.trim()}>
      {children}
    </Tag>
  );
}

interface DisclosureCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onToggle?: (open: boolean) => void;
  id?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Collapsible card built on native `<details>` so collapsed copy stays in the
 * server HTML for search engines while keeping the screen scannable.
 */
export function DisclosureCard({ title, subtitle, defaultOpen, open, onToggle, id, className = "", children }: DisclosureCardProps) {
  return (
    <details
      id={id}
      open={open !== undefined ? open : defaultOpen}
      onToggle={onToggle ? (event) => onToggle((event.currentTarget as HTMLDetailsElement).open) : undefined}
      className={`group scroll-mt-4 rounded-xl bg-surface ${className}`.trim()}
    >
      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-base font-semibold text-ink">{title}</span>
          {subtitle && <span className="text-sm text-ink-muted">{subtitle}</span>}
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="mt-0.5 size-5 shrink-0 text-ink-faint transition-transform duration-150 group-open:rotate-180"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 7.5 10 12.5 15 7.5" />
        </svg>
      </summary>
      <div className="flex flex-col gap-3 border-t border-line px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">{children}</div>
    </details>
  );
}
