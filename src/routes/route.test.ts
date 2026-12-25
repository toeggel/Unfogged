import { describe, expect, it } from "vitest";

import {
  finishRoute,
  fingerprint,
  getLastRoutePoint,
  routeLength,
  visitTime,
  type Route,
  type RoutePoint,
} from "./route";

const segment: RoutePoint[] = [{ lat: 47.1234567, lng: 8.1234567, time: 1000, alt: 500 }];

describe("finishRoute", () => {
  it("drops single-point segments and keys the route by its fingerprint", () => {
    const walked = [
      { lat: 47.1, lng: 8.1, time: 1000 },
      { lat: 47.2, lng: 8.2, time: 2000 },
    ];
    const route: Route = {
      id: "random",
      name: "Walk",
      source: "recorded",
      segments: [walked, [{ lat: 48, lng: 9, time: 3000 }]],
      startedAt: 500,
      recording: true,
    };

    expect(finishRoute(route, 4000)).toEqual({
      ...route,
      id: fingerprint([walked]),
      segments: [walked],
      endedAt: 4000,
      recording: false,
    });
    expect(finishRoute({ ...route, segments: [[walked[0]], [walked[1]]] }, 4000)).toBeNull();
  });
});

describe("visitTime", () => {
  it("uses endedAt, then startedAt, then undefined", () => {
    expect(visitTime({ endedAt: 3000, startedAt: 2000 } as Route)).toBe(3000);
    expect(visitTime({ startedAt: 2000 } as Route)).toBe(2000);
    expect(visitTime({} as Route)).toBeUndefined();
  });
});

describe("getLastRoutePoint", () => {
  it("returns the last point in the final non-empty segment", () => {
    const route = (segments: RoutePoint[][]): Route => ({
      id: "route",
      name: "Route",
      source: "imported",
      segments,
    });

    expect(getLastRoutePoint(undefined)).toBeNull();
    expect(getLastRoutePoint(route([[], [{ lat: 1, lng: 2 }]]))).toEqual({ lat: 1, lng: 2 });
    expect(getLastRoutePoint(route([[{ lat: 3, lng: 4 }], [{ lat: 1, lng: 2 }], []]))).toEqual({ lat: 1, lng: 2 });
    expect(getLastRoutePoint(route([[]]))).toBeNull();
  });
});

describe("fingerprint", () => {
  it("is stable for the same segments and differs for changed segments", () => {
    expect(fingerprint([segment])).toBe(fingerprint([[...segment]]));
    expect(fingerprint([[{ lat: 47.1234567, lng: 8.1234567, time: 1000, alt: 500 }]])).toBe(fingerprint([segment]));
    expect(fingerprint([segment])).not.toBe(fingerprint([[{ lat: 47.1244567, lng: 8.1234567, time: 1000, alt: 500 }]]));
  });
});

describe("routeLength", () => {
  it("sums distances within segments but not the gaps between them", () => {
    const metresPerDegree = (6_371_000 * Math.PI) / 180;
    const point = (metres: number): RoutePoint => ({ lat: 0, lng: metres / metresPerDegree });
    const route = { segments: [[point(0), point(10), point(30)], [point(500), point(520)], [point(900)]] } as Route;

    expect(routeLength(route)).toBeCloseTo(50, 6);
  });
});
