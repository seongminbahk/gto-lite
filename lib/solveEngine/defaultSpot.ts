import packageJson from "@/package.json";
import { buildNodeId } from "@/lib/actionTree/nodeId";
import { loadEquityMatrix } from "@/lib/equity/loadEquityMatrix";
import { DEFAULT_SETTINGS } from "@/lib/share/spotLink";
import { computeAvailableActions } from "@/lib/solveEngine/actionSizing";
import { CHIP_EV, isChipEv } from "@/lib/solveEngine/icm";
import { NO_RAKE } from "@/lib/solveEngine/rake";
import { replayActionPath } from "@/lib/solveEngine/replay";
import { solveActiveSeat } from "@/lib/solveEngine/solve";
import type { SolveResponse } from "@/types/solveApi";

let cached: SolveResponse | null = null;

/**
 * The opening decision /api/solve returns for the default table with no prior
 * actions, computed on the server so / and /ko ship the real range chart in
 * their initial HTML instead of an empty skeleton.
 */
export function solveDefaultSpot(): SolveResponse {
  if (cached) return cached;
  const { stackBb, format, rake, icm } = DEFAULT_SETTINGS;
  const effectiveRake = { structure: format.allowsRake ? rake.structure : NO_RAKE, noFlopNoDrop: rake.noFlopNoDrop };
  const effectiveIcm = format.allowsIcm ? icm : CHIP_EV;
  const replayed = replayActionPath([], stackBb, format);
  if (replayed.status !== "active") throw new Error("Default spot did not produce an active decision");

  const { activeSeat, potState, canonicalActionPath } = replayed;
  const availableActions = computeAvailableActions(activeSeat, potState, stackBb);
  const { hands, source } = solveActiveSeat(loadEquityMatrix(), activeSeat, potState, stackBb, effectiveRake, effectiveIcm);

  cached = {
    heroPosition: activeSeat,
    stackDepth: stackBb,
    nodeId: buildNodeId(canonicalActionPath),
    actionPath: canonicalActionPath,
    source,
    ...(isChipEv(effectiveIcm) ? {} : { icm: effectiveIcm.id }),
    generatedAt: new Date().toISOString(),
    version: packageJson.version,
    hands,
    potBb: potState.potBb,
    currentBetToCall: potState.currentBetToCall,
    availableActions,
  };
  return cached;
}
