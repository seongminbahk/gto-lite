const STORAGE_KEY = "gtoLite.fastFlop";

/** At or below this many cores the full flop lookahead passes 10s, so the quick one starts ticked. */
export const FAST_FLOP_MAX_CORES = 4;

/**
 * Whether the quick flop lookahead starts ticked when the user hasn't chosen.
 *
 * Core count alone misjudges phones: recent ones report 6–8 cores, which would
 * pick the full lookahead (FLOP_LOOKAHEAD, 24 turns × 12 rivers). Measured on a
 * K72 BTN-vs-BB flop at 100bb in headless Chrome told it has 8 cores (on a
 * desktop CPU, so a phone will be slower still), the full lookahead took 24.5s
 * and raised the browser's memory by about 790MB at its peak (solvePostflop.ts
 * notes up to 824MB of WASM memory); the quick one (FLOP_FAST_LOOKAHEAD, 10
 * turns, no rivers) took 3.9s and about 170MB. A phone that runs out of memory
 * reloads the tab and loses the hand, so a touch screen (`pointer: coarse`)
 * starts on the quick one too.
 */
export function defaultFastFlop(cores: number, coarsePointer: boolean): boolean {
  return coarsePointer || cores <= FAST_FLOP_MAX_CORES;
}

/** The user's own earlier choice, or null if they haven't made one in this browser. */
export function storedFastFlop(): boolean | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "1" ? true : value === "0" ? false : null;
  } catch {
    return null;
  }
}

/** Keeps the user's choice for later hands, which would otherwise start from the default again. */
export function rememberFastFlop(fast: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, fast ? "1" : "0");
  } catch {
    // Private browsing without storage: the choice lasts for this hand only.
  }
}

/** The checkbox's starting state: the user's own choice if they made one, else what suits this device. */
export function initialFastFlop(): boolean {
  const stored = storedFastFlop();
  if (stored !== null) return stored;
  const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  return defaultFastFlop(navigator.hardwareConcurrency ?? 0, coarse);
}
