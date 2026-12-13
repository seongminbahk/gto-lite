"use client";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

/** Toss-style pill tab selector. */
export function Segmented<T extends string>({ options, value, onChange, ariaLabel, className = "" }: SegmentedProps<T>) {
  return (
    <div role="tablist" aria-label={ariaLabel} className={`inline-flex flex-wrap gap-1 rounded-xl bg-sunken p-1 ${className}`.trim()}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.value)}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:min-h-10 ${
              selected ? "bg-raised text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
