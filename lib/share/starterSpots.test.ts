import { describe, expect, it } from "vitest";
import { SEAT_ORDER } from "@/lib/actionTree/seatOrder";
import { decodeSpot, encodeSpot } from "./spotLink";
import { STARTER_SPOTS } from "./starterSpots";
import { replayActionPath } from "@/lib/solveEngine/replay";

describe("STARTER_SPOTS", () => {
  it("encodes every starter spot into a non-empty share link that round-trips through decodeSpot", () => {
    for (const starter of STARTER_SPOTS) {
      expect(starter.query.length).toBeGreaterThan(0);
      expect(encodeSpot(starter.spot)).toBe(starter.query);
      const decoded = decodeSpot(`?${starter.query}`);
      expect(encodeSpot(decoded)).toBe(starter.query);
    }
  });

  it("sets up the flop starter as a resolved BTN vs BB pot with a 3-card flop ready to solve", () => {
    const flop = STARTER_SPOTS.find((s) => s.id === "flop")!;
    expect(flop.featured).toBe(true);
    expect(flop.spot.postflop.board).toEqual(["Ks", "7d", "2c"]);
    const replayed = replayActionPath(flop.spot.path, flop.spot.settings.stackBb, flop.spot.settings.format);
    expect(replayed.status).toBe("resolved");
    if (replayed.status === "resolved") {
      expect(replayed.reason).toBe("action-closed");
      const liveSeats = SEAT_ORDER.filter((seat) => !replayed.potState.foldedSeats.has(seat));
      expect(liveSeats).toEqual(["BTN", "BB"]);
    }
  });
});
