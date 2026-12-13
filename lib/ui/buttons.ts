// One button and link vocabulary for the whole site, so every control reads the
// same way: a filled primary for the one main action on a screen, a soft filled
// secondary for the rest, and a quiet ghost for navigation.

const BASE =
  "inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:min-h-10";

export const BUTTON_PRIMARY = `${BASE} bg-accent text-white hover:bg-accent-strong`;
export const BUTTON_SECONDARY = `${BASE} bg-raised text-ink hover:bg-raised-strong`;
export const BUTTON_GHOST = `${BASE} text-ink-muted hover:bg-raised hover:text-ink`;

export const BUTTON_SM = "px-3 py-1.5 text-sm";
export const BUTTON_MD = "px-4 py-2.5 text-base";

/** A text link inside running copy. */
export const TEXT_LINK = "font-semibold text-accent underline-offset-4 hover:underline";
