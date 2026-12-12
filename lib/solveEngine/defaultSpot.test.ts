import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/solve/route";
import { DEFAULT_SETTINGS } from "@/lib/share/spotLink";
import { solveDefaultSpot } from "./defaultSpot";

describe("solveDefaultSpot", () => {
  it("matches what POST /api/solve returns for the default table with no actions", async () => {
    const solved = solveDefaultSpot();
    const res = await POST(
      new Request("http://localhost/api/solve", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          effectiveStackBb: DEFAULT_SETTINGS.stackBb,
          actionPath: [],
          format: DEFAULT_SETTINGS.format.id,
          rake: DEFAULT_SETTINGS.rake.structure.id,
          noFlopNoDrop: DEFAULT_SETTINGS.rake.noFlopNoDrop,
          icm: DEFAULT_SETTINGS.icm.id,
        }),
      }),
    );
    expect(res.status).toBe(200);
    const apiBody = await res.json();
    expect({ ...solved, generatedAt: "" }).toEqual({ ...apiBody, generatedAt: "" });
  });
});
