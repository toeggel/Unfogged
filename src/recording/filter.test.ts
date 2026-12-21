import { describe, expect, it } from "vitest";

import { type RoutePoint } from "../routes/route";
import { type LocationFix } from "./location";
import { acceptFix } from "./filter";

const lastAccepted: RoutePoint = { lat: 0, lng: 0 };

const fixAtDistance = (distance: number, accuracy = 10): LocationFix => ({
  lat: 0,
  lng: (distance / 6_371_000 / Math.PI) * 180,
  accuracy,
  time: 1000,
});

describe("acceptFix", () => {
  it("always appends the first fix", () => {
    expect(acceptFix(null, fixAtDistance(0, 100))).toBe("append");
  });

  it("skips inaccurate fixes and fixes closer than 5 metres", () => {
    expect(acceptFix(lastAccepted, fixAtDistance(10, 30.1))).toBe("skip");
    expect(acceptFix(lastAccepted, fixAtDistance(10, 30))).toBe("append");
    expect(acceptFix(lastAccepted, fixAtDistance(4.99))).toBe("skip");
    expect(acceptFix(lastAccepted, fixAtDistance(5))).toBe("append");
  });

  it("starts a new segment only when the gap exceeds 100 metres", () => {
    expect(acceptFix(lastAccepted, fixAtDistance(100))).toBe("append");
    expect(acceptFix(lastAccepted, fixAtDistance(100.01))).toBe("new-segment");
  });
});
