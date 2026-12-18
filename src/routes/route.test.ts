import { describe, expect, it } from "vitest";

import { fingerprint, visitTime, type Route, type RoutePoint } from "./route";

const segment: RoutePoint[] = [{ lat: 47.1234567, lng: 8.1234567, time: 1000, alt: 500 }];

describe("visitTime", () => {
  it("uses endedAt, then startedAt, then undefined", () => {
    expect(visitTime({ endedAt: 3000, startedAt: 2000 } as Route)).toBe(3000);
    expect(visitTime({ startedAt: 2000 } as Route)).toBe(2000);
    expect(visitTime({} as Route)).toBeUndefined();
  });
});

describe("fingerprint", () => {
  it("is stable for the same segments and differs for changed segments", () => {
    expect(fingerprint([segment])).toBe(fingerprint([[...segment]]));
    expect(fingerprint([[{ lat: 47.1234567, lng: 8.1234567, time: 1000, alt: 500 }]])).toBe(fingerprint([segment]));
    expect(fingerprint([segment])).not.toBe(fingerprint([[{ lat: 47.1244567, lng: 8.1234567, time: 1000, alt: 500 }]]));
  });
});
