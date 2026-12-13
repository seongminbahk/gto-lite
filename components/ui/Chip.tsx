import Link from "next/link";
import type { ReactNode } from "react";

const SIZE = {
  sm: "px-2.5 py-1 text-xs",
  md: "px-3 py-1.5 text-sm",
} as const;

const BASE =
  "inline-flex items-center gap-1.5 rounded-full font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:min-h-9";

const TONE = {
  default: "bg-raised text-ink-muted hover:bg-raised-strong hover:text-ink",
  active: "bg-accent text-white hover:bg-accent-strong",
  static: "bg-raised text-ink",
} as const;

interface ChipProps {
  href?: string;
  onClick?: () => void;
  active?: boolean;
  size?: keyof typeof SIZE;
  className?: string;
  children: ReactNode;
}

/** Sans-serif rounded pill for links, filters, and hand/concept tags. */
export function Chip({ href, onClick, active = false, size = "md", className = "", children }: ChipProps) {
  const interactive = Boolean(href || onClick);
  const tone = active ? TONE.active : interactive ? TONE.default : TONE.static;
  const classes = `${BASE} ${SIZE[size]} ${tone} ${className}`.trim();

  if (href) {
    if (href.startsWith("#")) {
      return (
        <a href={href} className={classes}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={`${classes} cursor-pointer`}>
        {children}
      </button>
    );
  }

  return <span className={classes}>{children}</span>;
}
